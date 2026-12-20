import { useEffect, useState } from 'react';

export function useBjorkTone(tone) {
  const [autoTone, setAutoTone] = useState('light');

  useEffect(() => {
    if (tone === 'light' || tone === 'dark') return undefined;
    const sync = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setAutoTone(isDark ? 'dark' : 'light');
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => mo.disconnect();
  }, [tone]);

  if (tone === 'light' || tone === 'dark') return tone;
  return autoTone;
}
