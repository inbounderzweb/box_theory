import Image from "next/image";
import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { FOOTER, FOOTER_BLOG_LINK } from "@/lib/content";
import type { SiteInfo } from "@/services/site-content.service";

export function Footer({ site }: { site: SiteInfo }) {
  return (
    <footer className="roofer-footer bg-espresso text-ivory">
      <Container size="wide" className="pb-10 pt-20 lg:pt-28">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="flex flex-col gap-5">
            {/* The brand logo, as in the header: Logo-03 is its version for dark backgrounds (gold mark, white type). */}
            <Link href="/" aria-label="Box Theory home" className="w-fit">
              <Image src="/images/logos/Box%20Theory%20Logo-03.svg" alt="Box Theory" width={746} height={282} className="h-12 w-auto lg:h-14" />
            </Link>
            <p className="max-w-xs text-sm leading-7 text-ivory/65">{site.footerBlurb}</p>
          </div>

          {FOOTER.navGroups.map((group, groupIndex) => {
            const isLastGroup = groupIndex === FOOTER.navGroups.length - 1;
            const links = isLastGroup ? [...group.links, FOOTER_BLOG_LINK] : group.links;

            return (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="label text-ivory/40">{group.title}</h2>
                <ul className="mt-5 flex flex-col gap-3">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-[15px] text-ivory/80 transition-colors hover:text-champagne">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            );
          })}

          <div>
            <h2 className="label text-ivory/40">Contact</h2>
            <ul className="mt-5 flex flex-col gap-3 text-[15px]">
              <li>
                <a href={`tel:${site.phoneHref}`} className="text-ivory/80 transition-colors hover:text-champagne">
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="text-ivory/80 transition-colors hover:text-champagne">
                  {site.email}
                </a>
              </li>
              <li className="pt-2 text-ivory/50">{site.serviceAreas.join(" · ")}</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-ivory/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-ivory/40">{site.copyright}</p>
          <ul className="flex gap-6">
            {FOOTER.legal.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="text-[13px] text-ivory/40 transition-colors hover:text-champagne">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
