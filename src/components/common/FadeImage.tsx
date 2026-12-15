"use client";

import { useEffect, useState } from "react";
import Image, { type ImageProps } from "next/image";

/**
 * A next/image that eases in the way Apple's product pages do: it starts softly blurred and slightly enlarged, then
 * settles to sharp at full size as it finishes loading, so pictures never pop in half-drawn. Reduced motion shows the
 * picture normally.
 */
export function FadeImage({ className = "", onLoad, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);

  // Safety net: whatever happens to the load event, a picture is never left hidden.
  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Image
      {...props}
      // A picture that was already cached finishes before React attaches onLoad, so check it as it mounts.
      ref={(node) => { if (node?.complete && node.naturalWidth) setLoaded(true); }}
      onLoad={(event) => { setLoaded(true); onLoad?.(event); }}
      className={`${className} transition-[opacity,filter,scale] duration-[1300ms] ease-[cubic-bezier(.28,.11,.32,1)] motion-reduce:scale-100 motion-reduce:blur-0 motion-reduce:transition-none ${loaded ? "scale-100 opacity-100 blur-0" : "scale-[1.05] opacity-0 blur-[10px] motion-reduce:opacity-100"}`}
    />
  );
}
