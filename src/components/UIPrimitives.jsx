import React, { useEffect, useState } from 'react';
import { Compass, Plane } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function Reveal({ children, delay = 0, className = '' }) {
  const [ref, isVisible] = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`tb-reveal ${isVisible ? 'is-visible' : ''} ${className}`}
      style={{ '--tb-delay': `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function AnimatedCounter({ value, prefix = '', suffix = '', decimals = 0, duration = 650 }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const target = Number(value) || 0;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplay(target);
      return;
    }

    let frameId;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(target * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  const formatted =
    decimals > 0
      ? Number(display).toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(display).toLocaleString('en-US');

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function TravelLoader({ label = 'Preparing your travel gear...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3 position-relative"
        style={{
          width: 68,
          height: 68,
          backgroundColor: 'var(--tb-primary-soft)',
          border: '1px solid #cde0e4',
        }}
      >
        <Plane size={26} className="tb-travel-loader-plane" />
      </div>
      <div className="d-inline-flex align-items-center gap-2 small fw-semibold text-secondary">
        <Compass size={15} style={{ color: 'var(--tb-primary)' }} />
        <span>{label}</span>
      </div>
    </div>
  );
}

export function ProductSkeletonGrid({ count = 6 }) {
  return (
    <div className="row g-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="col-sm-6 col-xl-4">
          <div className="tb-card overflow-hidden">
            <div className="tb-skeleton" style={{ height: 205, borderRadius: 0 }} />
            <div className="p-3">
              <div className="tb-skeleton mb-2" style={{ height: 16, width: '42%' }} />
              <div className="tb-skeleton mb-2" style={{ height: 20, width: '85%' }} />
              <div className="tb-skeleton mb-3" style={{ height: 14, width: '70%' }} />
              <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                <div className="tb-skeleton" style={{ height: 22, width: '30%' }} />
                <div className="tb-skeleton" style={{ height: 30, width: '28%' }} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
