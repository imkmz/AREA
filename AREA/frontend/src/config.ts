// Configuration de l'API
// Détection automatique : web (via proxy Vite) ou mobile (IP directe)
function getApiBaseUrl(): string {
  // Si VITE_API_URL est défini, l'utiliser (pour override manuel)
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // Détection mobile : Capacitor utilise capacitor:// ou ionic://
  const isMobile = window.location.protocol === 'capacitor:' || 
                   window.location.protocol === 'ionic:' ||
                   window.location.protocol === 'http:' && window.location.hostname !== 'localhost';
  
  if (isMobile) {
    // Sur mobile : utiliser mDNS (marche sur tous les WiFi, pas besoin de changer l'IP)
    return "http://Antoines-MacBook-Air.local:8080";
  }
  
  // Sur web dev : utiliser le chemin relatif (proxy Vite)
  return "";
}

export const API_BASE_URL = getApiBaseUrl();
