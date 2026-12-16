"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import styles from "./IndustriesCarousel.module.css";

export type IndustryCard = { id: string; name: string; description: string; image?: string; link?: string };

const EASE = [0.22, 1, 0.36, 1] as const;

const ICONS: Record<string, string> = {
  "food-beverage": "M6 9h12l-1.2 10H7.2L6 9Zm-1-4h14v4H5V5Zm10 5v8",
  fmcg: "M7 4h4v3l1 2v11H6V9l1-2V4Zm8 6h3v10h-3M6 14h6",
  cosmetics: "M10 21v-8h4v8h-4Zm1-8V8l3-3v8M9 21h6",
  "retail-ecommerce": "M3 4h3l2 11h10l2-8H7M10 20h.01M17 20h.01",
  apparel: "M12 8a2 2 0 1 0-2-2M12 8v2l9 6a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 16l9-6",
  "consumer-products": "M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2",
  electronics: "M8 8h8v8H8V8Zm-3 3h3m-3 2h3m8-2h3m-3 2h3M11 5v3m2-3v3m-2 8v3m2-3v3",
  healthcare: "M9 4h6v5h5v6h-5v5H9v-5H4V9h5V4Z",
  "industrial-products": "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm0-6v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1",
  "export-businesses": "M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Zm0 0h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  "premium-brands": "M6 4h12l3 5-9 11L3 9l3-5Zm-3 5h18M9 4l3 5 3-5m-3 5v11",
  "d2c-startups": "m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12v9M12 12 4 7.5",
};

function Icon({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={ICONS[id] ?? ICONS["d2c-startups"]} />
    </svg>
  );
}

function Arrow({ direction = "diagonal" }: { direction?: "previous" | "next" | "diagonal" }) {
  const path = direction === "previous" ? "M19 12H5m5-5-5 5 5 5" : direction === "next" ? "M5 12h14m-5-5 5 5-5 5" : "M6 18 18 6M6 6h12v12";
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
}

/**
 * An industry explorer that auto-advances through the industries. The
 * progress bar's CSS animation is the timer: when it finishes, the next
 * industry is shown, so the bar and the content change can never drift apart.
 * Pausing the animation (hover, keyboard focus, off-screen, the pause button)
 * pauses autoplay where it stands, and reduced motion disables it entirely
 * because that media query removes the animation.
 */
export function IndustriesCarousel({ cards, content: c }: { cards: IndustryCard[]; content: Record<string, string> }) {
  const [activeId, setActiveId] = useState(cards[0]?.id ?? "");
  const [hovering, setHovering] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [inView, setInView] = useState(false);
  // Only manual picks are announced — a live region firing on every
  // automatic change would talk over screen-reader users constantly.
  const [announcement, setAnnouncement] = useState("");
  // Width ÷ height of each loaded picture, so the card takes the picture's
  // exact shape and shows all of it: no cropping and no empty bands.
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const index = Math.max(0, cards.findIndex(card => card.id === activeId));
  const selected = cards[index];
  if (!selected) return null;

  const running = !hovering && !keyboardFocus && inView;
  const pad = (n: number) => String(n).padStart(2, "0");
  const choose = (id: string) => {
    setActiveId(id);
    setAnnouncement(`${cards.find(card => card.id === id)?.name ?? ""} selected.`);
  };
  const go = (offset: number) => choose(cards[(index + offset + cards.length) % cards.length].id);
  const advance = () => setActiveId(cards[(index + 1) % cards.length].id);

  return (
    <section ref={sectionRef} id="industries" aria-labelledby="industries-title" className={styles.section}>
      <div className={styles.container}>
        <motion.div
          data-reveal
          className={styles.heading}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: reduceMotion ? 0 : 0.8, ease: EASE }}
        >
          <div>
            <h2 id="industries-title" className={styles.title}>{c["industries.heading"]} <span>{c["industries.accent"]}</span></h2>
          </div>
        </motion.div>

        <motion.div
          data-reveal
          className={styles.explorer}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduceMotion ? 0 : 0.9, delay: reduceMotion ? 0 : 0.12, ease: EASE }}
          // Mouse only: on touch screens "hover" sticks after a tap and would
          // stop autoplay for good.
          onPointerEnter={event => { if (event.pointerType === "mouse") setHovering(true); }}
          onPointerLeave={() => setHovering(false)}
          // Hold while a keyboard user is inside, but not after a mouse click
          // leaves focus on a button.
          onFocus={event => { if (event.target.matches(":focus-visible")) setKeyboardFocus(true); }}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false); }}
        >
          <div className={styles.directory}>
            <div className={styles.directoryHeading}><h3>{c["industries.listTitle"]}</h3><span>{pad(index + 1)} <span>/ {pad(cards.length)}</span></span></div>
            <ul className={styles.sectorList} aria-label="Select an industry">
              {cards.map((card, i) => <li key={card.id} className={styles.sectorItem} data-active={selected.id === card.id}>
                <button type="button" className={styles.sector} aria-pressed={selected.id === card.id} aria-controls="industry-preview" onClick={() => choose(card.id)}>
                  <span className={styles.sectorNumber}>{pad(i + 1)}</span><span className={styles.sectorName}>{card.name}</span>
                  {!card.link && <span className={styles.sectorArrow}><Arrow /></span>}
                </button>
                {/* The arrow is a real link when an admin has set a destination for this industry. */}
                {card.link && <Link href={card.link} className={styles.sectorLink} aria-label={`Go to ${card.name}`}><Arrow /></Link>}
              </li>)}
            </ul>
            <div className={styles.mobilePicker}>
              <label htmlFor="industry-select">EXPLORE YOUR INDUSTRY</label>
              <div className={styles.pickerControls}>
                <div className={styles.selectWrap}><select id="industry-select" value={selected.id} onChange={event => choose(event.target.value)} aria-controls="industry-preview">{cards.map((card, i) => <option value={card.id} key={card.id}>{pad(i + 1)} — {card.name}</option>)}</select><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></div>
                <button type="button" onClick={() => go(-1)} aria-label="Previous industry"><Arrow direction="previous" /></button>
                <button type="button" onClick={() => go(1)} aria-label="Next industry"><Arrow direction="next" /></button>
              </div>
            </div>
          </div>

          <div id="industry-preview" role="region" aria-label={selected.name} className={styles.preview} style={selected.image && ratios[selected.image] ? { aspectRatio: ratios[selected.image], minHeight: 0 } : undefined}>
            <AnimatePresence initial={false}>
              <motion.div key={selected.id} className={styles.imageLayer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.75, ease: EASE }} aria-hidden="true">
                {selected.image ? <Image src={selected.image} alt="" fill sizes="(max-width: 900px) calc(100vw - 40px), 55vw" unoptimized={selected.image.endsWith(".svg")} className={styles.image} onLoad={event => { const { naturalWidth: w, naturalHeight: h } = event.currentTarget; const src = selected.image!; if (w && h) setRatios(prev => (prev[src] === w / h ? prev : { ...prev, [src]: w / h })); }} /> : <div className={styles.imageFallback}><Icon id={selected.id} /></div>}
              </motion.div>
            </AnimatePresence>
            <div className={styles.shade} aria-hidden="true" />
            {/* The picture carries the selected industry's name and description at every screen size. */}
            <div className={styles.caption}>
              <span className={styles.captionNumber}>{pad(index + 1)} <span>/ {pad(cards.length)}</span></span>
              <h3 className={styles.captionTitle}>{selected.name}</h3>
              {selected.description && <p className={styles.description}>{selected.description}</p>}
              {selected.link && <Link href={selected.link} className={styles.captionLink}>Learn more<Arrow /></Link>}
            </div>
            {!reduceMotion && (
              <span className={styles.progress} aria-hidden="true">
                {/* Re-keyed per industry so every change, manual or automatic, restarts the timer. */}
                <span
                  key={selected.id}
                  className={styles.progressFill}
                  style={{ animationPlayState: running ? "running" : "paused" }}
                  onAnimationEnd={advance}
                />
              </span>
            )}
          </div>
        </motion.div>

        {/* <div className={styles.footer}><a href="#enquire">Let’s find your fit<Arrow /></a></div> */}
        <p className={styles.srOnly} role="status" aria-atomic="true">{announcement}</p>
      </div>
    </section>
  );
}
