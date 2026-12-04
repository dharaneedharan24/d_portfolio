import { useEffect, useState } from 'react';

export function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    // Only treat as primary touch device when coarse pointer is primary and no fine pointer exists
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const anyFine = window.matchMedia('(any-pointer: fine)').matches;
    return coarse && !anyFine;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const fineQuery = window.matchMedia('(any-pointer: fine)');

    const update = () => {
      setIsTouch(coarseQuery.matches && !fineQuery.matches);
    };

    coarseQuery.addEventListener('change', update);
    fineQuery.addEventListener('change', update);
    return () => {
      coarseQuery.removeEventListener('change', update);
      fineQuery.removeEventListener('change', update);
    };
  }, []);

  return isTouch;
}
