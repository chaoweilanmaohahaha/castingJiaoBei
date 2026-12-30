import { useEffect, useState } from 'react';
import { useGame } from '../game/store';

export function useEffectiveMotion(): boolean {
  const settingOn = useGame((s) => s.settings.motion);
  const [systemReduced, setSystemReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setSystemReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return settingOn && !systemReduced;
}
