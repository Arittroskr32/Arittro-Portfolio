import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import { Check, Download, ExternalLink } from 'lucide-react';
import { sitePath } from '../../services/config';

// To update the CV, replace this file in frontend/public/cv/ and keep the name.
const CV_FILE = 'Arittro_Sarkar_CV.pdf';
const CV_URL = sitePath(`cv/${CV_FILE}`);

// Text on the badge.
const FRONT = { photo: sitePath('cv/arittro-sarkar.jpg'), name: 'Arittro Sarkar', lines: ['Junior VAPT Engineer', 'CSE, RUET'] };
const BACK = {
  handle: 'Devil@32',
  lines: [
    '5 published CVEs',
    'eJPT certified',
    '6th worldwide, 07CTF 2025',
    'Vice President (Technical), RUET Cyber Security Club',
  ],
};

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 focus-visible:ring-electric-500';
const FACE = 'absolute inset-0 flex flex-col justify-center rounded-2xl p-5 shadow-2xl shadow-black/50 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';

const MAX_ANGLE = 50;
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/** A badge that swings like a pendulum when dragged and flips when clicked. */
function Badge() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const reduceMotion = useReducedMotion();
  const [flipped, setFlipped] = useState(false);

  const angle = useMotionValue(0);
  const velocity = useRef(0);
  const frame = useRef(0);
  const drag = useRef<{ x: number; angle: number } | null>(null);
  const moved = useRef(false);

  const swing = () => {
    cancelAnimationFrame(frame.current);
    if (reduceMotion) {
      angle.set(0);
      return;
    }
    let last = performance.now();
    const step = (now: number) => {
      // Scale by elapsed time so it swings at the same speed on any display.
      const dt = Math.min((now - last) / (1000 / 60), 3);
      last = now;
      velocity.current = (velocity.current - angle.get() * 0.012 * dt) * Math.pow(0.975, dt);
      const next = angle.get() + velocity.current * dt;
      if (Math.abs(next) + Math.abs(velocity.current) < 0.05) {
        velocity.current = 0;
        angle.set(0);
        return;
      }
      angle.set(next);
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  // A small push each time the badge scrolls into view.
  useEffect(() => {
    if (inView && !reduceMotion && !drag.current) {
      velocity.current += 1.8;
      swing();
    }
    return () => cancelAnimationFrame(frame.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduceMotion]);

  // Follow the pointer anywhere on the page while dragging.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!drag.current) return;
      const dx = e.clientX - drag.current.x;
      if (Math.abs(dx) > 5) moved.current = true;
      const next = clamp(drag.current.angle - dx * 0.17, MAX_ANGLE);
      velocity.current = clamp(next - angle.get(), 3);
      angle.set(next);
    };
    const onUp = () => {
      if (!drag.current) return;
      drag.current = null;
      swing();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion]);

  return <div ref={ref} className="relative h-[430px] touch-pan-y select-none">
      <motion.div style={{ rotate: angle, originX: 0.5, originY: 0 }} onPointerDown={e => {
      cancelAnimationFrame(frame.current);
      velocity.current = 0;
      moved.current = false;
      drag.current = { x: e.clientX, angle: angle.get() };
    }} className="absolute left-1/2 top-[-30px] -ml-[105px] w-[210px] cursor-grab active:cursor-grabbing">
        {/* Strap and clip */}
        <div className="mx-auto h-28 w-[22px] bg-[repeating-linear-gradient(#0EA5E9_0_16px,#0284C7_16px_20px)]" />
        <div className="relative z-10 mx-auto -mb-2 -mt-0.5 h-5 w-[38px] rounded-lg border-4 border-slate-300" />

        <button type="button" aria-label={flipped ? 'Show the front of the badge' : 'Show the back of the badge'} onClick={e => {
        // A drag ends in a click too; only a real click (or a key press) flips.
        if (e.detail === 0 || !moved.current) setFlipped(!flipped);
      }} className={`block h-[290px] w-[210px] cursor-[inherit] rounded-2xl [perspective:900px] ${FOCUS_RING}`}>
          <span className={`relative block h-full w-full transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? '[transform:rotateY(180deg)]' : ''}`}>
            <span className={`${FACE} items-center bg-warm-50 text-center text-navy-900`}>
              <img src={FRONT.photo} alt="" width={120} height={120} draggable={false} className="mb-3 h-[120px] w-[120px] rounded-full object-cover ring-4 ring-electric-500" />
              <span className="mb-1 text-xl font-bold leading-tight">{FRONT.name}</span>
              {FRONT.lines.map(line => <span key={line} className="text-[13px] leading-relaxed text-slate-600">{line}</span>)}
              <span className="mt-4 h-6 w-32 bg-[repeating-linear-gradient(90deg,#0A1628_0_2px,transparent_2px_5px,#0A1628_5px_9px,transparent_9px_11px)]" />
            </span>
            <span className={`${FACE} gap-2.5 border border-electric-500 bg-navy-900 text-left text-sm text-warm-50 [transform:rotateY(180deg)]`}>
              <span className="text-xl font-bold">{BACK.handle}</span>
              {BACK.lines.map(line => <span key={line} className="leading-snug">{line}</span>)}
            </span>
          </span>
        </button>
      </motion.div>
    </div>;
}

export function CvSection() {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    const timer = setTimeout(() => setStarted(false), 2500);
    return () => clearTimeout(timer);
  }, [started]);

  return <section id="cv" className="grid overflow-hidden rounded-2xl border border-navy-700 bg-[linear-gradient(120deg,#0c4a6e,#0A1628_65%)] md:grid-cols-2">
      <div className="order-2 min-w-0 self-center px-6 pb-9 pt-2 md:order-1 md:p-10 lg:p-14">
        <h3 className="mb-3 text-3xl font-bold tracking-tight text-warm-50 md:text-4xl">
          Let me introduce myself
        </h3>
        <p className="mb-7 max-w-md leading-relaxed text-slate-300">
          Everything on the badge, plus my projects and competition results, is
          in my CV.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={CV_URL} download={CV_FILE} onClick={() => setStarted(true)} className={`inline-flex min-w-[12rem] items-center justify-center bg-electric-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-electric-500/20 transition-colors duration-300 hover:bg-electric-600 ${FOCUS_RING}`}>
            {started ? <Check className="mr-2 h-4 w-4" /> : <Download className="mr-2 h-4 w-4" />}
            <span aria-live="polite">{started ? 'Download started' : 'Download CV'}</span>
          </a>
          <a href={CV_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center whitespace-nowrap border border-slate-500 px-7 py-3.5 text-sm font-medium text-warm-50 transition-colors duration-300 hover:border-electric-500 hover:text-electric-500 ${FOCUS_RING}`}>
            <ExternalLink className="mr-2 h-4 w-4" />
            View online
          </a>
        </div>
      </div>
      <div className="order-1 min-w-0 md:order-2">
        <Badge />
      </div>
    </section>;
}
