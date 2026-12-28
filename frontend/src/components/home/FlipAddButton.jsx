import { useEffect, useRef, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * 3D perspective pill button modeled on the Slab template's KickflipButton.
 * Pops upward, flips 360deg showing its product underside + brass hardware accents,
 * and swaps label at mid-flight.
 */
export function FlipAddButton({
  inCart = false,
  image = '/images/silk-scarf.jpg',
  idleLabel = 'Add to Cart',
  activeLabel = 'In Your Cart',
  variant = 'emerald', // 'emerald' | 'dark'
  disabled = false,
  onToggle,
  className,
  type = 'button',
}) {
  const [go, setGo] = useState('');
  const [labelActive, setLabelActive] = useState(inCart);
  const timers = useRef([]);

  useEffect(() => {
    if (!go) setLabelActive(inCart);
  }, [inCart, go]);

  useEffect(() => {
    return () => timers.current.forEach(clearTimeout);
  }, []);

  const handleClick = (e) => {
    if (disabled || go) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    onToggle?.(rect, e);
    if (reduce) {
      setLabelActive(!inCart);
      return;
    }
    setGo(inCart ? 'off' : 'on');
    timers.current.push(window.setTimeout(() => setLabelActive(!inCart), 380));
    timers.current.push(window.setTimeout(() => setGo(''), 820));
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handleClick}
      data-go={go || undefined}
      aria-pressed={inCart}
      className={cn(
        'skr-flip disabled:opacity-45 disabled:cursor-not-allowed',
        variant === 'dark' ? 'skr-flip--dark' : '',
        className
      )}
    >
      <span className="skr-shadow" />
      <span className="skr-air">
        <span className="skr-deck">
          <span className={cn('skr-face skr-face-top', labelActive && 'is-active')}>
            <span className="skr-face-inner">
              {labelActive ? (
                <Check className="h-3 w-3 shrink-0" strokeWidth={2.6} />
              ) : (
                <ShoppingBag className="h-3 w-3 shrink-0" strokeWidth={2.2} />
              )}
              <span>{disabled ? 'Out of Stock' : labelActive ? activeLabel : idleLabel}</span>
            </span>
          </span>
          <span className="skr-face skr-face-bot" aria-hidden="true">
            <img src={image} alt="" draggable={false} />
            <span className="skr-truck" style={{ left: '17%' }} />
            <span className="skr-truck" style={{ right: '17%' }} />
          </span>
        </span>
      </span>
    </button>
  );
}
