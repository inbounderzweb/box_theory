import type { ReactNode } from "react";

type Item = { label: string; title: string; text: string };

/** Vision and Mission beside the photo stack: both statements on one screen, split by hairlines. */
export function PurposeTabs({ items, media }: { items: readonly Item[]; media: ReactNode }) {
  return (
    <div className="roofer-container">
      <h2 id="story-title" className="sr-only">Our Vision and Mission</h2>
      <div className="grid items-center gap-12 md:gap-16 lg:grid-cols-2 lg:gap-0">
        {/* Photo stack on a soft cream disc. */}
        <div className="relative isolate lg:pr-14">
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_50%_40%,#f5ece0,#f1e7da_60%,transparent_72%)]" />
          {media}
        </div>
        {/* Statements, set off from the photos by a vertical hairline on wide screens. */}
        <div className="mx-auto w-full max-w-[600px] divide-y divide-cocoa-umber/15 lg:mx-0 lg:max-w-none lg:border-l lg:border-cocoa-umber/15 lg:py-2 lg:pl-16">
          {items.map(item => (
            <article key={item.label} className="py-10 first:pt-0 last:pb-0 md:py-12">
              <p className="mb-5 flex items-center gap-4 text-[13px] font-semibold uppercase tracking-[.18em] text-gold-medium md:text-[14px]">
                {/* <span aria-hidden="true" className="h-px w-12 bg-gold-medium" /> */}
                {item.label}
              </p>
              <h3 className="font-display text-[clamp(26px,2.7vw,38px)] font-bold leading-[1.15] tracking-[-.025em] text-balance">{item.title}</h3>
              <p className="mt-4 max-w-[560px] text-[15px] leading-[1.8] text-cocoa-light md:text-[17px]">{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
