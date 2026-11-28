import { useState, useEffect } from "react";
import { Dimensions, ScaledSize } from "react-native";
import { Breakpoints } from "../constants/theme";

export interface ResponsiveInfo {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isWide: boolean;
  contentPadding: number;
  maxContentWidth: number;
  gridColumns: number;
}

export function useResponsive(): ResponsiveInfo {
  const [dimensions, setDimensions] = useState(() => Dimensions.get("window"));

  useEffect(() => {
    const onChange = ({ window }: { window: ScaledSize }) => {
      setDimensions(window);
    };

    const subscription = Dimensions.addEventListener("change", onChange);
    return () => {
      subscription?.remove();
    };
  }, []);

  const width = dimensions.width;
  const height = dimensions.height;

  const isMobile = width < Breakpoints.mobile;
  const isTablet = width >= Breakpoints.mobile && width < Breakpoints.tablet;
  const isDesktop = width >= Breakpoints.tablet;
  const isWide = width >= Breakpoints.mobile;

  const contentPadding = isMobile ? 16 : isTablet ? 24 : 32;
  const gridColumns = isMobile ? 1 : isTablet ? 2 : 3;

  return {
    width,
    height,
    isMobile,
    isTablet,
    isDesktop,
    isWide,
    contentPadding,
    maxContentWidth: Breakpoints.maxContentWidth,
    gridColumns,
  };
}
