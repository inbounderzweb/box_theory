"use client";

import { FadeImage } from "@/components/common/FadeImage";
import { motion, useReducedMotion } from "motion/react";
import { DEFAULT_WHY_CHOOSE_US_CONTENT, type WhyChooseUsContent } from "@/config/why-choose-us";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Shown in the picture spot until an admin picks one under Why Choose Us. */
export const DEFAULT_WHY_CHOOSE_IMAGE = "/images/hero_section/box_png.png";

// One line icon per card position: consultancy, sourcing, prototyping, protection, scaling, coordination.
const ICONS = [
  <>
    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
    <path d="m4 7.5 8 4.5 8-4.5M12 12v9" />
  </>,
  <>
    <path d="m12 4 8 4-8 4-8-4 8-4Z" />
    <path d="m4 12 8 4 8-4M4 16l8 4 8-4" />
  </>,
  <>
    <path d="M5 19C5 10 8 6 12 6s7 4 7 13" />
    <rect x="3.5" y="17.5" width="3" height="3" rx=".5" />
    <rect x="17.5" y="17.5" width="3" height="3" rx=".5" />
    <rect x="10.5" y="4.5" width="3" height="3" rx=".5" />
    <path d="M4 6h6.5M13.5 6H20" />
  </>,
  <>
    <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </>,
  <>
    <path d="M5 20v-3M9 20v-6M13 20v-8M17 20v-11" />
    <path d="m4 13 6-5 3 2 6-6M15 4h4v4" />
  </>,
  <>
    <circle cx="12" cy="8" r="3" />
    <path d="M6.5 19c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5" />
    <circle cx="5" cy="10" r="2" />
    <path d="M2 18c0-2 1.3-3.6 3-4" />
    <circle cx="19" cy="10" r="2" />
    <path d="M22 18c0-2-1.3-3.6-3-4" />
  </>,
];

/** The picture card: a simple animate-on-scroll entrance (fade and zoom in from the right), played once. */
function BoxShowcase({ image }: { image: string }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, x: reduce ? 0 : 60, scale: reduce ? 1 : 0.92 }}
      whileInView={{ opacity: 1, x: 0, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: reduce ? 0.2 : 0.9, delay: 0.1, ease: EASE }}
      className="relative z-0 order-first min-h-[300px] sm:min-h-[380px] lg:order-none lg:-ml-[10%] lg:min-h-0"
    >
      <div className="absolute inset-[4%]">
        <FadeImage src={image} alt="" fill sizes="(min-width: 1024px) 32vw, 100vw" quality={85} className="object-contain drop-shadow-[0_26px_26px_rgb(74_56_49/.22)]" />
      </div>
    </motion.div>
  );
}

export function WhyChooseUs({ image: customImage, content: saved }: { image?: string; content?: Partial<WhyChooseUsContent> | null }) {
  const content = { ...DEFAULT_WHY_CHOOSE_US_CONTENT, ...saved };
  const image = customImage || DEFAULT_WHY_CHOOSE_IMAGE;
  const reduceMotion = useReducedMotion();

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduceMotion ? 0 : 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: reduceMotion ? 0.2 : 0.8, delay, ease: EASE },
  });

  return (
    <section
      id="why-choose-us"
      aria-labelledby="why-choose-title"
      className="relative isolate overflow-hidden bg-[#faf6f1] py-20 text-[#2b221d] md:py-28"
    >
      {/* Soft diagonal band behind the picture, top right. */}
      <div
        aria-hidden="true"
        className="absolute -right-[18%] -top-[30%] -z-10 hidden h-[130%] w-[42%] rotate-[38deg] rounded-[120px] bg-[linear-gradient(180deg,#f1e9df,#f6f0e9)] lg:block"
      />

      <div className="roofer-container">
        <motion.p {...rise(0)} className="mb-5 flex items-center gap-4 text-[12px] font-medium tracking-[.22em] text-[#4a3f38]">
          {content.eyebrow}
          <span aria-hidden="true" className="h-px w-16 bg-[#b98a4e] md:w-[96px]" />
        </motion.p>
        <motion.h2
          {...rise(0.1)}
          id="why-choose-title"
          className="font-display text-[clamp(30px,4vw,56px)] font-semibold leading-[1.1] tracking-[-.02em] text-[#2b221d]"
        >
          {content.heading} <span className="text-[#b98a4e]">{content.headingAccent}</span>
        </motion.h2>
        <motion.p {...rise(0.15)} className="mt-4 max-w-[900px] text-[15px] leading-[1.6] text-[#4a3f38] md:text-[17px]">
          {content.intro}
        </motion.p>

        <div className="mt-10 grid items-stretch gap-8 md:mt-14 lg:grid-cols-[minmax(0,2.15fr)_minmax(0,1fr)] lg:gap-10">
          {/* Phones: a swipeable row, one card and a peek of the next. From 640px: the grid. */}
          <ul className="relative z-10 order-last flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [-ms-overflow-style:none] [scrollbar-width:none] lg:order-none lg:pb-0 [&::-webkit-scrollbar]:hidden min-[640px]:grid min-[640px]:auto-rows-fr min-[640px]:grid-cols-2 min-[640px]:overflow-visible min-[640px]:pb-0 lg:grid-cols-3 lg:gap-5">
            {content.cards.map((item, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: reduceMotion ? 0.2 : 0.7, delay: 0.2 + index * 0.07, ease: EASE }}
                className="w-[78%] shrink-0 snap-start rounded-[14px] border border-[#efe5da] bg-[#fffdfb]/85 p-6 backdrop-blur-[3px] shadow-[0_10px_30px_-18px_rgb(74_56_49/.25)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(74_56_49/.35)] min-[640px]:w-auto motion-reduce:transform-none"
              >
                <span aria-hidden="true" className="grid size-[46px] place-items-center rounded-[10px] bg-[#f5ebdf] text-[#8a5a2b]">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-[26px]">
                    {ICONS[index % ICONS.length]}
                  </svg>
                </span>
                <h3 className="mt-5 font-display text-[19px] font-semibold leading-[1.3] tracking-[-.01em] text-[#1f1814] lg:text-[20px]">{item.title}</h3>
                <p className="mt-3 text-[14px] leading-[1.7] text-[#5a4f48]">{item.body}</p>
              </motion.li>
            ))}
          </ul>

          {/* The admin-chosen picture. Absolutely positioned inside, so on wide screens it is exactly as tall as the
              two card rows beside it and never stretches them. */}
          <BoxShowcase image={image} />
        </div>
      </div>
    </section>
  );
}
