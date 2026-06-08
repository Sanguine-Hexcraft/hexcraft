import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { OverlayEvent, PayloadOf } from '@hexcraft/shared';
import { useHub } from '../lib/useHub.js';

type Roll = { id: string } & PayloadOf<'random'>;

const HOLD_MS = 5000; // how long the die stays on screen after settling
const TUMBLE_MS = 750; // duration of the number "tumble" before it settles

/**
 * OBS browser source. Listens for `random` events and plays a spin-in
 * animation with a tumbling number that settles on the result.
 */
export function DiceOverlay() {
  const [roll, setRoll] = useState<Roll | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>();

  useHub((event: OverlayEvent) => {
    if (event.type !== 'random') return;
    setRoll({ id: event.id, ...event.payload });
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setRoll(null), HOLD_MS);
  });

  useEffect(() => () => clearTimeout(hideTimer.current), []);

  return (
    <div className="overlay-root">
      <AnimatePresence>
        {roll && <Die key={roll.id} roll={roll} />}
      </AnimatePresence>
    </div>
  );
}

function Die({ roll }: { roll: Roll }) {
  const display = useTumble(roll.result, roll.max);

  return (
    <motion.div
      className="die"
      initial={{ scale: 0.2, rotate: -180, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      exit={{ scale: 0.4, opacity: 0, y: 30 }}
      transition={{ type: 'spring', stiffness: 220, damping: 16 }}
    >
      <span className="value">{display}</span>
      <div className="die-caption">
        <span className="who">{roll.user}</span> rolled{' '}
        <strong>{roll.result}</strong>{' '}
        <span className="max">(0–{roll.max})</span>
      </div>
    </motion.div>
  );
}

/** Cycle random numbers for a beat, then settle on the real result. */
function useTumble(result: number, max: number): number {
  const [n, setN] = useState(result);

  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => {
      if (performance.now() - start >= TUMBLE_MS) {
        setN(result);
        clearInterval(id);
      } else {
        setN(Math.floor(Math.random() * (max + 1)));
      }
    }, 60);
    return () => clearInterval(id);
  }, [result, max]);

  return n;
}
