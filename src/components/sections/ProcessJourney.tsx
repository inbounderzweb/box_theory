"use client";

import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, type KeyboardEvent, useRef, useState } from "react";
import { PROCESS_STEPS as STEP_DEFAULTS } from "@/lib/content";
import styles from "./ProcessJourney.module.css";

const EASE = [0.22, 1, 0.36, 1] as const;
// One line icon per step, in step order (public/images/icons). Drawn as a CSS mask so it takes the text colour.
const STEP_ICONS = ["01-connect", "02-investigate", "03-conceptualise", "04-source", "05-coordinate"].map(name => `/images/icons/${name}.svg`);

function StepIcon({ index, className }: { index: number; className: string }) {
  return <span aria-hidden="true" className={className} style={{ "--icon": `url(${STEP_ICONS[index % STEP_ICONS.length]})` } as CSSProperties} />;
}

function Arrow({ next = false }: { next?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={next ? "M5 12h14m-5-5 5 5-5 5" : "M6 18 18 6M6 6h12v12"} /></svg>;
}

export function ProcessJourney({ content: c }: { content: Record<string, string> }) {
  const PROCESS_STEPS = STEP_DEFAULTS.map((step, i) => ({ ...step, title: c[`process.s${i + 1}.title`], description: c[`process.s${i + 1}.body`] }));
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectStep = (index: number) => {
    setActive(index);
    tabs.current[index]?.focus({ preventScroll: true });
  };

  const navigateSteps = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = PROCESS_STEPS.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % PROCESS_STEPS.length; break;
      case "ArrowLeft": next = (index + last) % PROCESS_STEPS.length; break;
      case "Home": next = 0; break;
      case "End": next = last; break;
      default: return;
    }
    event.preventDefault();
    selectStep(next);
  };

  return (
    <section id="process" aria-labelledby="process-title" className={styles.section}>
      <div className={styles.container}>
        <motion.div
          data-reveal
          className={styles.heading}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: reduceMotion ? 0 : 0.7, ease: EASE }}
        >
          <div>
            <p className={styles.eyebrow}><span aria-hidden="true" />{c["process.eyebrow"]}</p>
            <h2 id="process-title" className={styles.title}>{c["process.title"]}<span> {c["process.accent"]}</span></h2>
          </div>
          {/* <div className={styles.intro}>
            <p>A streamlined process to bring your packaging vision to life.</p>
            <span className={styles.stepCount}><span>06</span> connected steps. One packaging partner.</span>
          </div> */}
        </motion.div>

        <motion.div
          data-reveal
          className={styles.journey}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 0.1, ease: EASE }}
        >
          {/* Tablet and desktop: five columns under one hairline; a gold marker slides to the selected step. */}
          <div className={styles.tabArea} style={{ "--active": active, "--count": PROCESS_STEPS.length } as CSSProperties}>
            <span className={styles.marker} aria-hidden="true" />
            <div className={styles.tabs} role="tablist" aria-label="Packaging process stages">
              {PROCESS_STEPS.map((step, index) => (
                <button
                  key={step.id}
                  ref={node => { tabs.current[index] = node; }}
                  type="button"
                  role="tab"
                  id={`process-tab-${step.id}`}
                  aria-controls={`process-panel-${step.id}`}
                  aria-selected={active === index}
                  tabIndex={active === index ? 0 : -1}
                  onClick={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  onKeyDown={event => navigateSteps(event, index)}
                  className={styles.tab}
                >
                  <span className={styles.stepNumber}>{step.step}</span>
                  <StepIcon index={index} className={`${styles.icon} ${styles.tabIcon}`} />
                  <span className={styles.stepTitle}>{step.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.details}>
            {PROCESS_STEPS.map((step, index) => (
              <div key={step.id} role="tabpanel" id={`process-panel-${step.id}`} aria-labelledby={`process-tab-${step.id}`} hidden={active !== index} tabIndex={0} className={styles.panel}>
                {active === index && <motion.div key={step.id} className={styles.panelContent} initial={{ opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.45, ease: EASE }}>
                  <span className={styles.panelNumber} aria-hidden="true">{step.step}</span>
                  <div className={styles.panelCopy}><h3>{step.title}</h3><p>{step.description}</p></div>
                  {index < PROCESS_STEPS.length - 1 ? <button type="button" onClick={() => selectStep(index + 1)} className={styles.nextStep}>Next step<Arrow next /></button> : <a href="#enquire" className={styles.nextStep}>Start your project<Arrow /></a>}
                </motion.div>}
              </div>
            ))}
          </div>
          {/* Phones: every step at once, as a vertical timeline. */}
          <ol className={styles.timeline}>
            {PROCESS_STEPS.map((step, index) => (
              <li key={step.id} className={styles.timelineItem}>
                <StepIcon index={index} className={`${styles.icon} ${styles.timelineIcon}`} />
                <div>
                  <h3><span>{step.step}</span>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
          {/* <p className={styles.hint}><span aria-hidden="true">↳</span> Select a step to explore the journey.</p> */}
        </motion.div>
      </div>
    </section>
  );
}
