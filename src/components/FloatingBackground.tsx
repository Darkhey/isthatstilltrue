import React, { useMemo } from 'react';
import { GraduationCap, Sparkles, BookOpen, Lightbulb, Atom, Beaker, Globe, Zap, Clock, Monitor, Rocket, Telescope } from 'lucide-react';

const ICONS = [GraduationCap, Sparkles, BookOpen, Lightbulb, Atom, Beaker, Globe, Zap, Clock, Monitor, Rocket, Telescope];

// Deterministic pseudo-random so positions stay stable between renders.
const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

/** Page-wide layer: icons drift across the whole screen, plus soft color glows. */
export const FloatingBackground: React.FC = () => {
  const particles = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        Icon: ICONS[i % ICONS.length],
        top: `${Math.round(rand(i + 1) * 92)}%`,
        size: 16 + Math.round(rand(i + 50) * 22),
        duration: 28 + Math.round(rand(i + 100) * 34),
        delay: -Math.round(rand(i + 150) * 60),
        reverse: i % 3 === 0,
        tone: i % 2 === 0 ? 'text-primary' : 'text-secondary-foreground',
      })),
    []
  );

  return (
    <div aria-hidden className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-primary/15 blur-3xl animate-blob" />
      <div className="absolute top-1/3 -right-40 h-[28rem] w-[28rem] rounded-full bg-accent/20 blur-3xl animate-blob [animation-delay:-8s]" />
      <div className="absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-primary/10 blur-3xl animate-blob [animation-delay:-16s]" />
      {particles.map(({ Icon, top, size, duration, delay, reverse, tone }, i) => (
        <div
          key={i}
          className={`absolute left-0 ${tone} opacity-25 dark:opacity-30 animate-drift-across`}
          style={{
            top,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            animationDirection: reverse ? 'reverse' : 'normal',
          }}
        >
          <Icon style={{ width: size, height: size }} strokeWidth={1.6} />
        </div>
      ))}
    </div>
  );
};
