/**
 * Device capability detection for performance optimization
 * Detects low-spec devices and provides hooks to conditionally enable/disable heavy features
 */

import { useEffect, useState, useMemo } from "react";

/**
 * Check if device is low-spec based on hardware concurrency and device memory
 * @returns {boolean} true if device is considered low-spec
 */
export function isLowSpecDevice() {
  if (typeof navigator === "undefined") return false;

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;

  // Consider low-spec if 4 or fewer cores OR 4GB or less memory
  return cores <= 4 || memory <= 4;
}

/**
 * Check if device prefers reduced motion
 * @returns {boolean} true if reduced motion is preferred
 */
export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Check if device has coarse pointer (touch screen)
 * @returns {boolean} true if touch device
 */
export function isTouchDevice() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

/**
 * Hook to detect device capabilities and performance tier
 * @returns {Object} device capabilities and performance settings
 */
export function useDeviceCapabilities() {
  const [capabilities, setCapabilities] = useState({
    isLowSpec: false,
    prefersReducedMotion: false,
    isTouch: false,
    cores: 4,
    memory: 4,
  });

  useEffect(() => {
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;
    const isLowSpec = cores <= 4 || memory <= 4;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    setCapabilities({
      isLowSpec,
      prefersReducedMotion,
      isTouch,
      cores,
      memory,
    });

    // Listen for changes in reduced motion preference
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e) => setCapabilities(prev => ({ ...prev, prefersReducedMotion: e.matches }));
    mediaQuery.addEventListener("change", handler);

    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Performance settings based on device capabilities
  const performanceSettings = useMemo(() => {
    if (capabilities.prefersReducedMotion) {
      return {
        // Reduced motion - static content still renders, just no animations
        enableParticles: true,
        enableGalaxyCursor: false,
        enableStarfield: true,
        enableParticleSystem: true,
        enableLenis: false,
        enableScrollAnimations: false,
        particleCount: 20,
        galaxyStarCount: 0,
        starfieldCount: 150, // Static stars and planets still render
      };
    }

    if (capabilities.isLowSpec) {
      return {
        // Reduced animations for low-spec
        enableParticles: true,
        enableGalaxyCursor: false,  // Full galaxy cursor disabled on low-spec
        enableStarfield: true,
        enableParticleSystem: true,
        enableLenis: !capabilities.isTouch, // Disable Lenis on touch anyway
        enableScrollAnimations: true,
        particleCount: 15,  // Reduced from 50-60
        galaxyStarCount: 50, // Low-spec: enable lightweight star trail
        starfieldCount: 100, // Reduced from 260
      };
    }

    // High-spec device - full animations
    return {
      enableParticles: true,
      enableGalaxyCursor: true,
      enableStarfield: true,
      enableParticleSystem: true,
      enableLenis: !capabilities.isTouch,
      enableScrollAnimations: true,
      particleCount: 60,
      galaxyStarCount: 220,
      starfieldCount: 260,
    };
  }, [capabilities]);

  return {
    ...capabilities,
    ...performanceSettings,
  };
}

/**
 * Hook for components that need to know if they should render at all
 * @param {boolean} required - whether this feature is required (will render even on low-spec if true)
 * @returns {boolean} whether to render the component
 */
export function useShouldRender(required = false) {
  const { isLowSpec, prefersReducedMotion } = useDeviceCapabilities();

  if (prefersReducedMotion) return required;
  if (isLowSpec) return required;
  return true;
}