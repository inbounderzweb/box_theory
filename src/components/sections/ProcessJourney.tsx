"use client";

import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, useState } from "react";
import { PROCESS_STEPS as STEP_DEFAULTS } from "@/lib/content";
import styles from "./ProcessJourney.module.css";

const EASE = [0.22, 1, 0.36, 1] as const;
// One line icon per step, in step order (public/images/icons). Drawn as a CSS mask so it takes the text colour.
const STEP_ICONS = ["01-connect", "02-investigate", "03-conceptualise", "04-source", "05-coordinate"].map(name => `/images/icons/${name}.svg`);

function StepIcon({ index, className }: { index: number; className: string }) {
  return <span aria-hidden="true" className={className} style={{ "--icon": `url(${STEP_ICONS[index % STEP_ICONS.length]})` } as CSSProperties} />;
}

/** Open carton line drawing with a soft gold fill inside, as in the section mock. */
function OpenBox() {
  return (
    <svg viewBox="0 0 340 290" fill="none" aria-hidden="true" className={styles.box}>
      <defs>
        <linearGradient id="pj-inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9d6b6" /><stop offset="1" stopColor="#f8efe2" /></linearGradient>
        <linearGradient id="pj-front" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fdf8f1" /><stop offset="1" stopColor="#f3e6d2" /></linearGradient>
        <radialGradient id="pj-shadow"><stop offset="0" stopColor="#c9ab7c" stopOpacity=".35" /><stop offset="1" stopColor="#c9ab7c" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="160" cy="262" rx="135" ry="22" fill="url(#pj-shadow)" />
      <g stroke="#9a7235" strokeWidth="2" strokeLinejoin="round">
        {/* inside of the box */}
        <path d="M55 100 170 60l115 40-115 45Z" fill="url(#pj-inside)" />
        <path d="M170 60v85" stroke="#c9a873" strokeWidth="1" />
        {/* back flaps */}
        <path d="M55 100 15 54 130 18l40 42Z" fill="#fdf8f1" />
        <path d="M285 100l35-46L205 18l-35 42Z" fill="#fdf8f1" />
        {/* front faces */}
        <path d="M55 100v105l115 60V145Z" fill="url(#pj-front)" />
        <path d="M285 100v105l-115 60V145Z" fill="#fbf4ea" />
        {/* front flaps */}
        <path d="M55 100 0 135l118 52 52-42Z" fill="#fefaf4" />
        <path d="M285 100l55 35-118 52-52-42Z" fill="#fefaf4" />
      </g>
    </svg>
  );
}

export function ProcessJourney({ content: c }: { content: Record<string, string> }) {
  const PROCESS_STEPS = STEP_DEFAULTS.map((step, i) => ({ ...step, title: c[`process.s${i + 1}.title`], description: c[`process.s${i + 1}.body`] }));
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);

  const reveal = (delay = 0) => ({
    initial: { opacity: 0, y: reduceMotion ? 0 : 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : delay, ease: EASE },
  });

  return (
    <section id="process" aria-labelledby="process-title" className={styles.section}>

      <div className={styles.container}>
        <motion.div data-reveal className={styles.intro} {...reveal()}>
          <h2 id="process-title" className={styles.title}>{c["process.title"]}<span>{c["process.accent"]}</span></h2>
          <p className={styles.lead}>{c["process.lead"]}</p>
          <div className={styles.art}><span className={styles.blob} aria-hidden="true" /><OpenBox /></div>
        </motion.div>

        <motion.ol data-reveal className={styles.steps} {...reveal(0.1)}>
          {PROCESS_STEPS.map((step, index) => {
            const isOpen = open === index;
            return (
              <li key={step.id} className={styles.item} data-open={isOpen || undefined}>
                {/* The title button stretches over the whole card (::after), so the card is one click target. */}
                <span className={styles.number} aria-hidden="true">{step.step}</span>
                <span className={styles.divider} aria-hidden="true" />
                <StepIcon index={index} className={styles.icon} />
                <h3 className={styles.itemHeading}>
                  <button
                    type="button"
                    id={`process-step-${step.id}`}
                    aria-expanded={isOpen}
                    aria-controls={`process-panel-${step.id}`}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className={styles.trigger}
                  >
                    <span className={styles.srOnly}>Step {step.step}: </span>{step.title}
                  </button>
                </h3>
                <div id={`process-panel-${step.id}`} role="region" aria-labelledby={`process-step-${step.id}`} className={styles.panel} inert={!isOpen}>
                  <div className={styles.panelInner}><p>{step.description}</p></div>
                </div>
                <span className={styles.toggle} aria-hidden="true" />
              </li>
            );
          })}
        </motion.ol>
      </div>
    </section>
  );
}
