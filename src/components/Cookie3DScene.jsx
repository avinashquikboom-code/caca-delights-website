'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Cookie3DScene() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 420;

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.3, 5.4);
    camera.lookAt(0, 0, 0);

    // Renderer
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Lighting — warm luxury patisserie studio setup
    const ambient = new THREE.AmbientLight(0xf8ebdd, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffe6bd, 2.1);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xd9a441, 1.8, 16);
    rimLight.position.set(-4, 2, -2);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xd9a441, 0.65);
    fillLight.position.set(-2, -3, 4);
    scene.add(fillLight);

    // Cookie Group
    const cookieGroup = new THREE.Group();
    cookieGroup.scale.setScalar(1.08);
    scene.add(cookieGroup);

    // Golden browned-butter cookie body
    const doughGeo = new THREE.CylinderGeometry(1.65, 1.72, 0.42, 48);
    const doughMat = new THREE.MeshStandardMaterial({
      color: 0xb97b42,
      roughness: 0.84,
      metalness: 0.04,
    });
    const dough = new THREE.Mesh(doughGeo, doughMat);
    dough.castShadow = true;
    dough.receiveShadow = true;
    cookieGroup.add(dough);

    // Slightly toasted golden crust rim
    const rimGeo = new THREE.TorusGeometry(1.56, 0.14, 16, 48);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x9c5f2c,
      roughness: 0.88,
      metalness: 0.02,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.02;
    cookieGroup.add(rim);

    // 70% Dark Belgian Chocolate Chunks
    const chipMat = new THREE.MeshStandardMaterial({
      color: 0x2d1508,
      roughness: 0.3,
      metalness: 0.18,
    });
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + (i % 3) * 0.4;
      const radius = i < 6 ? 0.45 : i < 11 ? 0.95 : 1.32;
      const chipScale = 0.12 + (i % 3) * 0.035;
      const chip = new THREE.Mesh(new THREE.DodecahedronGeometry(chipScale, 0), chipMat);
      chip.position.set(
        Math.cos(angle) * radius,
        0.19 + (i % 2) * 0.04,
        Math.sin(angle) * radius
      );
      chip.rotation.set(i * 0.5, i * 0.9, i * 0.2);
      chip.castShadow = true;
      cookieGroup.add(chip);
    }

    // Flaky Maldon sea salt crystals
    const saltMat = new THREE.MeshStandardMaterial({
      color: 0xf8ebdd,
      roughness: 0.22,
      metalness: 0.4,
    });
    const saltCoords = [
      [-0.5, 0.24, 0.2],
      [0.35, 0.25, -0.4],
      [0.7, 0.22, 0.55],
      [-0.85, 0.21, -0.45],
      [0.1, 0.24, 0.85],
    ];
    saltCoords.forEach(([x, y, z], idx) => {
      const flake = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), saltMat);
      flake.position.set(x, y, z);
      flake.rotation.set(0.2, idx, 0.3);
      cookieGroup.add(flake);
    });

    // Orbiting luxury golden halo ring
    const goldRingGeo = new THREE.TorusGeometry(2.18, 0.022, 12, 96);
    const goldRingMat = new THREE.MeshStandardMaterial({
      color: 0xd9a441,
      roughness: 0.2,
      metalness: 0.92,
    });
    const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat);
    goldRing.rotation.x = Math.PI / 2;
    cookieGroup.add(goldRing);

    // Subtle soft shadow plane underneath
    const shadowGeo = new THREE.CircleGeometry(2.4, 48);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x1a0a03,
      transparent: true,
      opacity: 0.22,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.35;
    scene.add(shadowPlane);

    // Gentle pointer parallax
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.4;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.25;
    };
    container.addEventListener('pointermove', onPointerMove);

    // Resize handling
    const onResize = () => {
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let animId;
    const clock = new THREE.Clock();
    const renderFrame = () => {
      const t = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        cookieGroup.rotation.y = t * 0.38 + targetX;
        cookieGroup.rotation.x = 0.46 + Math.sin(t * 0.65) * 0.08 + targetY;
        cookieGroup.position.y = Math.sin(t * 1.1) * 0.14;
      } else {
        cookieGroup.rotation.set(0.46, 0.4, 0);
      }
      renderer.render(scene, camera);
      animId = requestAnimationFrame(renderFrame);
    };
    renderFrame();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-[340px] sm:h-[420px] lg:h-[480px] w-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D artisanal cookie"
    />
  );
}
