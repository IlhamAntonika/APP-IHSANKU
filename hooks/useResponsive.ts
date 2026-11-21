import { useWindowDimensions } from 'react-native';

/**
 * Hook Responsivitas Layar — IHSANKU
 * Mendukung adaptasi berbagai ukuran layar mobile (layar kecil <= 360dp, standar, hingga tablet).
 */
export const useResponsive = () => {
  const { width, height, fontScale } = useWindowDimensions();
  const isSmallPhone = width < 360;
  const isTablet = width >= 768;
  const contentMaxWidth = isTablet ? 680 : width;

  return {
    width,
    height,
    fontScale,
    isSmallPhone,
    isTablet,
    contentMaxWidth,
  };
};
