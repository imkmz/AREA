// Hook personnalisé pour charger les CSS conditionnels selon la plateforme
import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

/**
 * Hook qui charge automatiquement le CSS mobile ou web selon la plateforme
 * @param componentName - Le nom du composant (ex: 'DiscordArea', 'YouTubeArea')
 * @param basePath - Le chemin de base où se trouvent les fichiers CSS (par défaut: '../pages/services')
 * @example
 * ```tsx
 * const MyComponent = () => {
 *   usePlatformCSS('MyComponent');
 *   // Le hook chargera automatiquement MyComponent.mobile.css ou MyComponent.css
 *   return <div>...</div>;
 * };
 * ```
 */
export const usePlatformCSS = (componentName: string, basePath: string = '../pages/services') => {
  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    const cssFile = isNative ? 'mobile' : 'web';
    const platform = isNative ? '📱 Mobile' : '🌐 Web';
    
    console.log(`✨ Loading ${platform} CSS for ${componentName}`);
    
    // Charger le CSS de manière dynamique
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `${basePath}/${componentName}.${cssFile}.css`;
    link.id = `platform-css-${componentName}`;
    
    link.onload = () => {
      console.log(`✅ ${platform} CSS loaded: ${componentName}.${cssFile}.css`);
    };
    
    link.onerror = () => {
      console.warn(`⚠️ Could not load ${componentName}.${cssFile}.css`);
    };
    
    document.head.appendChild(link);
    
    // Cleanup: retirer le CSS quand le composant est démonté
    return () => {
      const existingLink = document.getElementById(`platform-css-${componentName}`);
      if (existingLink) {
        existingLink.remove();
      }
    };
  }, [componentName, basePath]);
};

// Export des informations de plateforme pour usage général
export const isNativePlatform = () => Capacitor.isNativePlatform();
export const isWebPlatform = () => !Capacitor.isNativePlatform();
export const getPlatform = () => Capacitor.getPlatform();
export const isIOS = () => Capacitor.getPlatform() === 'ios';
export const isAndroid = () => Capacitor.getPlatform() === 'android';
