"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type ImageProps } from "next/image";

/**
 * A next/image that reveals the way Apple's product pages do, only when the visitor scrolls to it: it fades in while
 * gently settling from slightly enlarged to its true size, on Apple's own easing curve. A picture already on screen when the page opens shows at once, with no
 * animation. Plays once. Reduced motion shows the picture normally.
 */
export function FadeImage({ className = "", onLoad, ...props }: ImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);
  // True when the picture was already on screen as the page opened: it shows without animating.
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    const node = ref.current;
    // A picture that was already cached finishes before React attaches onLoad, so check it as it mounts.
    if (node?.complete && node.naturalWidth) setLoaded(true);
    // Safety net: whatever happens to the load event, a picture is never left hidden.
    const timer = window.setTimeout(() => setLoaded(true), 2500);

    if (!node || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return () => window.clearTimeout(timer);
    }
    let first = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const initial = first;
        first = false;
        if (entry.isIntersecting) {
          if (initial) setInstant(true);
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    observer.observe(node);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  const shown = instant || (loaded && inView);

  return (
    <Image
      {...props}
      ref={ref}
      onLoad={(event) => { setLoaded(true); onLoad?.(event); }}
      className={`${className} ${instant ? "" : "transition-[opacity,scale] duration-[1400ms] ease-[cubic-bezier(.28,.11,.32,1)] motion-reduce:transition-none"} ${shown ? "scale-100 opacity-100" : "scale-[1.06] opacity-0 motion-reduce:scale-100 motion-reduce:opacity-100"}`}
    />
  );
}
