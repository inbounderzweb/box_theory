import { Fragment } from "react";
import { getImageProps } from "next/image";
import { IndustriesDirectory } from "@/components/sections/IndustriesDirectory";
import { IndustriesServed } from "@/components/sections/IndustriesServed";
import { FeaturedProducts } from "@/components/sections/FeaturedProducts";
import { ProcessJourney } from "@/components/sections/ProcessJourney";
import { ScrollEffects } from "@/components/sections/ScrollEffects";
import { HeroVideo } from "@/components/sections/HeroVideo";
import type { WhyChooseUsContent } from "@/config/why-choose-us";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { SITE } from "@/lib/content";
import { getPageContent } from "@/services/site-content.service";
import { getSiteContent, getSiteImage } from "@/services/site-image.service";
import { listActiveFeaturedProducts } from "@/services/featured-product.service";
import { getLandingBanner } from "@/services/landing-banner.service";

function BoxIcon({ variant = 0 }: { variant?: number }) {
  return <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m20 5 14 8v15l-14 8-14-8V13L20 5Z"/><path d="m6 13 14 8 14-8M20 21v15M13 9l14 8"/>{variant % 2 === 0 && <path d="m25 25 5-3M25 29l5-3"/>}</svg>;
}

const HERO_ALT = "Box Theory delivery truck at a warehouse dock with a branded carton and tape roll in warm light";

export default async function Page() {
  const [c, banner, featuredProducts, whyChooseImage, whyChooseContent] = await Promise.all([getPageContent("home"), getLandingBanner(), listActiveFeaturedProducts(), getSiteImage("why-choose-us"), getSiteContent<WhyChooseUsContent>("why-choose-us")]);
  const words = (line: string) => line.split(/\s+/).filter(Boolean).map((word, i) => <Fragment key={i}>{i > 0 && " "}<span className="roofer-hero-word">{word}</span></Fragment>);
  const marquee = [1, 2, 3, 4, 5, 6].map(i => c[`marquee.${i}`]);
  const faqs = [1, 2, 3, 4, 5].map(i => [c[`faq.q${i}`], c[`faq.a${i}`]] as const);
  const common = { alt: HERO_ALT, fill: true, priority: true, quality: 80 } as const;
  const heroDesktop = banner.desktopImage ? getImageProps({ ...common, src: banner.desktopImage.url, sizes: "100vw" }).props : null;
  // Mobile falls back to the desktop image if only one image was uploaded.
  const mobileSource = banner.mobileImage ?? banner.desktopImage;
  const heroMobile = mobileSource ? getImageProps({ ...common, src: mobileSource.url, sizes: "100vw" }).props : null;
  return (
    <div className="roofer-home">
      <ScrollEffects />
      {/* Hero stays pinned while the next sections slide over it; the wrapper releases it once covered. */}
      <div className="roofer-hero-stack">
      <section className="roofer-hero" aria-labelledby="hero-title">
        {heroDesktop && (
          <picture>
            {heroMobile && <source media="(max-width: 767px)" srcSet={heroMobile.srcSet} />}
            <source media="(min-width: 768px)" srcSet={heroDesktop.srcSet} />
            <img {...heroDesktop} alt={HERO_ALT} className="roofer-hero-image" />
          </picture>
        )}
        <HeroVideo desktopSrc={banner.desktopVideo?.url} mobileSrc={banner.mobileVideo?.url} />
        <div className="roofer-container roofer-hero-content">
          {/* <p className="roofer-eyebrow"><span /> PACKAGING CONSULTANCY & EXECUTION</p> */}
          <h1 id="hero-title">
            <span className="roofer-hero-line">{words(c["hero.line1"])}</span><br />
            <span className="roofer-hero-line">{words(c["hero.line2"])}</span>
          </h1>
          <p className="roofer-hero-copy">{c["hero.copy"]}</p>
          <div className="roofer-actions">
            <a className="roofer-button" href={c["hero.primaryLink"]}>{c["hero.primary"]} <span aria-hidden="true">↗</span></a>
            <a className="roofer-text-link" href={c["hero.secondaryLink"]}>{c["hero.secondary"]} <span aria-hidden="true">↗</span></a></div>
          <div className="roofer-hero-note"><span className="roofer-note-icon"><BoxIcon /></span><p>{c["hero.noteTitle"]}<small>{c["hero.noteSub"]}</small></p></div>
        </div>
        {/* <div className="roofer-hero-caption" aria-hidden="true">THOUGHTFULLY DESIGNED. EXPERTLY DELIVERED.</div> */}
      </section>

      <section className="roofer-marquee" aria-label="What we do">
        <div className="roofer-marquee-track">
          {[0, 1].map(copy => (
            <ul key={copy} className="roofer-marquee-group" aria-hidden={copy === 1 ? "true" : undefined}>
              {marquee.map(item => (
                <li key={item}><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m20 5 14 8v15l-14 8-14-8V13L20 5Z"/><path d="m6 13 14 8 14-8M20 21v15"/></svg>{item}</li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      <WhyChooseUs image={whyChooseImage?.url} content={whyChooseContent} />
      </div>

      <IndustriesServed content={c} />

      {/* Wrapper bounds the pinned corrugated section so it releases once the next section has covered it. */}
      <div>
        <IndustriesDirectory content={c} />
        <ProcessJourney content={c} />
      </div>

      <FeaturedProducts products={featuredProducts} />

      <section className="roofer-section roofer-faq"><div className="roofer-container roofer-split"><div><p className="roofer-eyebrow">{c["faq.eyebrow"]}</p>
      <h2>{c["faq.line1"]} <br />{c["faq.line2"]}</h2>
      {/* <p className="roofer-intro">Every packaging project is different. Here are a few things to know before we get started.</p>
      <a className="roofer-text-link" href={`mailto:${SITE.email}`}>Ask Us Something Else <span aria-hidden="true">↗</span></a> */}
      </div>
      <div>{faqs.map(([question, answer], index) => <details className="roofer-faq-item" key={question} open={index === 0}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></div></section>

    </div>
  );
}
