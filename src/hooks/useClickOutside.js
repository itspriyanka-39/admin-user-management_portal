import { useEffect, useRef } from 'react';

function useClickOutside(ref, onOutside, enabled = true) {
  const callbackRef = useRef(onOutside);

  // Keep the latest callback without repeatedly adding event listeners.
  useEffect(() => {
    callbackRef.current = onOutside;
  }, [onOutside]);

  useEffect(() => {
    if (!enabled) return;

    function handlePointerDown(event) {
      if (
        ref.current &&
        !ref.current.contains(event.target)
      ) {
        callbackRef.current();
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        callbackRef.current();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [ref, enabled]);
}

export default useClickOutside;