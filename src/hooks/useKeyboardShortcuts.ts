import { useEffect, useRef } from "react";

export interface ShortcutConfig {
  key: string; // e.g. "k" or "Escape"
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  handler: (e: KeyboardEvent) => void;
  disabled?: boolean;
  preventDefault?: boolean;
}

export function useKeyboardShortcuts(shortcuts: ShortcutConfig[]) {
  const listRef = useRef<ShortcutConfig[]>(shortcuts);
  
  // Keep the configuration reference fresh so event listeners always access current state values
  useEffect(() => {
    listRef.current = shortcuts;
  }, [shortcuts]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = 
        target.tagName === "INPUT" || 
        target.tagName === "TEXTAREA" || 
        target.isContentEditable;

      for (const config of listRef.current) {
        if (config.disabled) continue;

        // Compare key name (case-insensitive)
        const keyMatch = e.key.toLowerCase() === config.key.toLowerCase();
        
        const reqCtrl = config.ctrlKey ?? false;
        const reqAlt = config.altKey ?? false;
        const reqShift = config.shiftKey ?? false;

        const actualCtrl = e.ctrlKey || e.metaKey;
        const actualAlt = e.altKey;
        const actualShift = e.shiftKey;

        if (
          keyMatch &&
          actualCtrl === reqCtrl &&
          actualAlt === reqAlt &&
          actualShift === reqShift
        ) {
          // Prevent letter-only shortcuts from triggering while typing in input fields
          const isModifierPressed = actualCtrl || actualAlt;
          const isCommandKey = ["escape", "enter", "arrowup", "arrowdown", "arrowleft", "arrowright", "tab"].includes(config.key.toLowerCase());
          
          if (isInput && !isModifierPressed && !isCommandKey) {
            continue;
          }

          if (config.preventDefault !== false) {
            e.preventDefault();
          }
          config.handler(e);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
}
