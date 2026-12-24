import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { Check, Download, ExternalLink } from 'lucide-react';
import { sitePath } from '../../services/config';

// To update the CV, replace this file in frontend/public/cv/ and keep the name.
const CV_FILE = 'Arittro_Sarkar_CV.pdf';
const CV_URL = sitePath(`cv/${CV_FILE}`);

// Highlights from the CV, typed out one after another.
const HIGHLIGHTS = [
  '5 published CVEs',
  'eJPT certified penetration tester',
  'Junior VAPT Engineer at Cyenetic Solutions',
  '6th worldwide in 07CTF 2025',
];

// Line widths (%) of the illustrated CV page.
const PAGE_BLOCKS = [
  { title: 'Experience', lines: [94, 82, 88] },
  { title: 'Published CVEs', lines: [90, 76, 84] },
  { title: 'Certifications', lines: [86, 70] },
  { title: 'Projects', lines: [80] },
];

const FOCUS_RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900 focus-visible:ring-electric-500';

/** Types and erases each phrase in turn while `active`. */
function useTypewriter(phrases: string[], active: boolean) {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [erasing, setErasing] = useState(false);
  const phrase = phrases[index];

  useEffect(() => {
    if (!active) return;
    const typed = !erasing && length === phrase.length;
    const timer = setTimeout(() => {
      if (typed) {
        setErasing(true);
      } else if (erasing && length === 0) {
        setErasing(false);
        setIndex((index + 1) % phrases.length);
      } else {
        setLength(length + (erasing ? -1 : 1));
      }
    }, typed ? 1800 : erasing ? 20 : 45);
    return () => clearTimeout(timer);
  }, [active, erasing, index, length, phrase, phrases]);

  return phrase.slice(0, length);
}

function CvPage({ animate }: { animate: boolean }) {
  let line = 0;
  return <div className="relative h-full w-full overflow-hidden rounded-lg bg-warm-50 p-5 text-left shadow-2xl shadow-black/50">
      <div className="text-base font-bold leading-tight text-navy-900">Arittro Sarkar</div>
      <div className="mt-0.5 text-[10px] font-medium text-electric-600">Cybersecurity · CSE, RUET</div>
      <div className="mt-3 h-px bg-navy-900/20" />
      {PAGE_BLOCKS.map(block => <div key={block.title} className="mt-3">
          <div className="text-[9px] font-bold uppercase tracking-wider text-navy-900">{block.title}</div>
          {block.lines.map(width => {
        const delay = 0.3 + line++ * 0.09;
        return <motion.div key={width} className="mt-1.5 h-1.5 origin-left rounded-full bg-navy-700/25" style={{ width: `${width}%` }} initial={animate ? { scaleX: 0 } : false} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay, duration: 0.5, ease: 'easeOut' }} />;
      })}
        </div>)}
      {animate && <motion.div className="absolute inset-x-0 top-0 h-16 border-b-2 border-electric-500 bg-gradient-to-b from-transparent to-electric-500/25" initial={{ y: -70 }} animate={{ y: 340 }} transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.8, ease: 'easeInOut' }} />}
    </div>;
}

export function CvSection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const animate = !useReducedMotion();
  const typed = useTypewriter(HIGHLIGHTS, inView && animate);
  const [started, setStarted] = useState(false);

  // Pointer position inside the card, from 0 to 1.
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const spring = { stiffness: 150, damping: 18 };
  const rotateX = useSpring(useTransform(pointerY, [0, 1], [14, -14]), spring);
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-24, 12]), spring);
  const glowX = useTransform(pointerX, v => `${v * 100}%`);
  const glowY = useTransform(pointerY, v => `${v * 100}%`);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${glowX} ${glowY}, rgba(14, 165, 233, 0.18), transparent 70%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!animate || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - box.left) / box.width);
    pointerY.set((e.clientY - box.top) / box.height);
  };
  const handlePointerLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  useEffect(() => {
    if (!started) return;
    const timer = setTimeout(() => setStarted(false), 2500);
    return () => clearTimeout(timer);
  }, [started]);

  return <motion.section ref={ref} id="cv" initial={animate ? { opacity: 0, y: 30 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
      <div onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave} className="group relative overflow-hidden rounded-2xl border border-electric-500/30 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-800 transition-colors duration-300 hover:border-electric-500/70">
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: glow }} />

        <div className="relative grid items-center gap-10 p-6 md:grid-cols-[1fr_auto] md:p-10 lg:px-14">
          <div className="min-w-0">
            <h3 className="mb-4 text-3xl font-bold tracking-tight text-warm-50 md:text-4xl">
              My CV, <span className="text-electric-500">ready to download</span>
            </h3>
            <p className="mb-6 max-w-lg leading-relaxed text-slate-400">
              Education, experience, vulnerability research, CTF results and
              projects in one PDF.
            </p>

            <ul className="sr-only">
              {HIGHLIGHTS.map(item => <li key={item}>{item}</li>)}
            </ul>
            <div aria-hidden="true" className="mb-8 flex min-h-[4rem] max-w-lg items-center rounded-lg border border-navy-700 bg-black/30 px-4 py-2 font-mono text-sm text-warm-50">
              <span>
                <span className="mr-2 text-electric-500">$</span>
                {animate ? typed : HIGHLIGHTS[0]}
                <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-electric-500 motion-safe:animate-pulse" />
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={CV_URL} download={CV_FILE} onClick={() => setStarted(true)} className={`group/button relative inline-flex min-w-[12rem] items-center justify-center overflow-hidden bg-electric-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-electric-500/30 transition-all duration-300 hover:bg-electric-600 hover:shadow-electric-500/50 ${FOCUS_RING}`}>
                <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1/2 -translate-x-[150%] -skew-x-12 bg-white/20 transition-transform duration-700 motion-safe:group-hover/button:translate-x-[250%]" />
                {started ? <Check className="mr-2 h-4 w-4" /> : <Download className="mr-2 h-4 w-4 transition-transform motion-safe:group-hover/button:translate-y-0.5" />}
                <span aria-live="polite">{started ? 'Download started' : 'Download CV'}</span>
              </a>
              <a href={CV_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center whitespace-nowrap border border-slate-700 px-7 py-3.5 text-sm font-medium text-warm-50 transition-colors duration-300 hover:border-electric-500 hover:text-electric-500 ${FOCUS_RING}`}>
                <ExternalLink className="mr-2 h-4 w-4" />
                View online
              </a>
            </div>
          </div>

          {/* Illustrated page. The buttons beside it do the same, so it stays out of the tab order. */}
          <a href={CV_URL} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true" className="mx-auto block py-4 [perspective:900px] md:mx-6">
            <motion.div style={{ rotateX: animate ? rotateX : 0, rotateY: animate ? rotateY : 0 }} className="relative h-[300px] w-[220px] [transform-style:preserve-3d]">
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-lg border border-electric-500/40 bg-electric-500/10 transition-transform duration-500 group-hover:translate-x-5 group-hover:translate-y-5" />
              <CvPage animate={animate} />
              <div className="absolute -right-5 top-8 rounded-md bg-electric-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg [transform:translateZ(50px)]">
                PDF
              </div>
            </motion.div>
          </a>
        </div>
      </div>
    </motion.section>;
}
