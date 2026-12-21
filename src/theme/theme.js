import colors from './colors';
import typography from './typography';
import spacing from './spacing';
import breakpoints, { mediaQueries } from './breakpoints';

// Centralized Customer Website Theme (no cross-app dependencies)
export const theme = {
  brand: 'CASA DELIGHTS',
  colors,
  typography,
  spacing,
  breakpoints,
  mediaQueries,
};

export { colors, typography, spacing, breakpoints, mediaQueries };
export default theme;
