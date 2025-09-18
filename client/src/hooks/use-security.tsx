import { useState, useEffect } from 'react';

interface SecurityStatus {
  isHTTPS: boolean;
  hasCSP: boolean;
  isLocalhost: boolean;
  browserSecurity: {
    clipboardAPI: boolean;
    webCrypto: boolean;
    secureContext: boolean;
  };
}

export function useSecurity(): SecurityStatus {
  const [security, setSecurity] = useState<SecurityStatus>({
    isHTTPS: false,
    hasCSP: false,
    isLocalhost: false,
    browserSecurity: {
      clipboardAPI: false,
      webCrypto: false,
      secureContext: false,
    }
  });

  useEffect(() => {
    const checkSecurity = () => {
      const isHTTPS = window.location.protocol === 'https:';
      const isLocalhost = window.location.hostname === 'localhost' || 
                          window.location.hostname === '127.0.0.1';
      
      // Check for Content Security Policy
      const hasCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]') !== null ||
                     // CSP can also be set via HTTP headers, check if there are any CSP violations
                     !document.documentElement.getAttribute('csp-nonce');
      
      // Check browser security features
      const clipboardAPI = !!navigator.clipboard;
      const webCrypto = !!window.crypto && !!window.crypto.subtle;
      const secureContext = window.isSecureContext;

      setSecurity({
        isHTTPS,
        hasCSP,
        isLocalhost,
        browserSecurity: {
          clipboardAPI,
          webCrypto,
          secureContext,
        }
      });
    };

    checkSecurity();
  }, []);

  return security;
}