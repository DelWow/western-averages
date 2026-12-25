'use client';

import { useEffect, useRef, useState, useCallback, useImperativeHandle, forwardRef } from 'react';

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
const NETWORK_ERROR = 'Network restriction detected. Please try using cellular data or a different network.';

declare global {
  interface Window {
    turnstile: {
      render: (element: HTMLElement, options: {
        sitekey: string;
        action?: string;
        callback?: (token: string) => void;
        'error-callback'?: () => void;
        'expired-callback'?: () => void;
        theme?: 'light' | 'dark' | 'auto';
        size?: 'normal' | 'compact';
      }) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface TurnstileProps {
  siteKey: string;
  action?: string;
  onVerify: (token: string) => void;
  onError?: () => void;
  onExpire?: () => void;
  theme?: 'light' | 'dark' | 'auto';
  size?: 'normal' | 'compact';
  className?: string;
}

export interface TurnstileRef {
  resetTurnstile: () => void;
}

const Turnstile = forwardRef<TurnstileRef, TurnstileProps>(({
  siteKey,
  action,
  onVerify,
  onError,
  onExpire,
  theme = 'auto',
  size = 'normal',
  className = '',
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (window.turnstile) {
      const readyTimer = setTimeout(() => setIsLoaded(true), 0);
      return () => clearTimeout(readyTimer);
    }

    // Other instances may still need the script after this widget unmounts.
    function removeWidget() {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore cleanup errors
        }
      }
    }

    const existingScript = document.querySelector(`script[src="${SCRIPT_URL}"]`);
    if (existingScript) {
      const timeout = setTimeout(() => {
        if (!window.turnstile) handleError();
      }, 10_000);
      const poll = setInterval(() => {
        if (window.turnstile) handleLoad();
      }, 100);

      function stopPolling() {
        clearInterval(poll);
        clearTimeout(timeout);
      }

      function handleLoad() {
        setIsLoaded(true);
        stopPolling();
      }

      function handleError() {
        setError(NETWORK_ERROR);
        stopPolling();
      }

      existingScript.addEventListener('load', handleLoad);
      existingScript.addEventListener('error', handleError);
      return () => {
        stopPolling();
        existingScript.removeEventListener('load', handleLoad);
        existingScript.removeEventListener('error', handleError);
        removeWidget();
      };
    }

    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => setIsLoaded(true);
    script.onerror = () => setError(NETWORK_ERROR);
    document.body.appendChild(script);

    return removeWidget;
  }, []);

  useEffect(() => {
    if (!siteKey) {
      console.warn('Turnstile: Site key is missing. Check NEXT_PUBLIC_TURNSTILE_SITE_KEY in .env.local');
      return;
    }

    if (!isLoaded || !containerRef.current || !window.turnstile || widgetIdRef.current) {
      return;
    }

    // Use a small delay to ensure the container is fully in the DOM
    const timer = setTimeout(() => {
      if (!containerRef.current || widgetIdRef.current) {
        return;
      }

      try {
        const widgetId = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action,
          callback: (token: string) => {
            setError(null);
            onVerify(token);
          },
          'error-callback': () => {
            // Don't set error state immediately - the widget should still be visible
            console.error('Turnstile: Verification failed');
            onError?.();
          },
          'expired-callback': () => {
            console.warn('Turnstile: Token expired');
            onExpire?.();
          },
          theme,
          size,
        });
        widgetIdRef.current = widgetId;
      } catch (e) {
        setError('Failed to render Turnstile widget');
        console.error('Turnstile render error:', e);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [isLoaded, siteKey, action, onVerify, onError, onExpire, theme, size]);

  const reset = useCallback(() => {
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
        setError(null);
      } catch (e) {
        console.error('Turnstile reset error:', e);
      }
    }
  }, []);

  useImperativeHandle(ref, () => ({
    resetTurnstile: reset,
  }), [reset]);

  const displayError = siteKey ? error : 'Turnstile site key is not configured';

  if (displayError) {
    return (
      <div className={`text-red-600 text-sm ${className}`}>
        <p className="mb-2">{displayError}</p>
        {displayError === NETWORK_ERROR && (
          <p className="text-xs text-gray-600 mb-2">
            This often happens on corporate WiFi networks. Try switching to cellular data or a personal network.
          </p>
        )}
        <button
          onClick={reset}
          className="mt-2 text-xs underline hover:no-underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className={`turnstile-container min-h-[65px] max-w-full ${className}`}
      data-testid="turnstile-container"
    >
      {!isLoaded && (
        <div className="text-xs text-gray-400 text-center py-4">
          Loading verification...
        </div>
      )}
    </div>
  );
});

Turnstile.displayName = 'Turnstile';

export default Turnstile;
