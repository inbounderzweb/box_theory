"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { PointerEvent } from "react";
import { FeaturedEnquiry } from "./FeaturedEnquiry";
import styles from "./FeaturedProducts.module.css";

const EASE = [0.22, 1, 0.36, 1] as const;

export type FeaturedProductCard = { id: string; name: string; image: string; imagePosition?: string; isCutout: boolean };

function ProductCard({ product, index }: { product: FeaturedProductCard; index: number }) {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 90, damping: 24 });
  const rotateY = useSpring(y, { stiffness: 90, damping: 24 });

  const followPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(-((event.clientY - bounds.top) / bounds.height - 0.5) * 5);
    y.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 5);
  };

  return (
    <motion.article
      data-reveal
      className={`${styles.card} ${product.isCutout ? styles.heroCard : ""}`}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduceMotion ? 0 : 0.95, delay: reduceMotion ? 0 : index * 0.13, ease: EASE }}
    >
      <div className={styles.visual} onPointerMove={followPointer} onPointerLeave={() => { x.set(0); y.set(0); }}>
        <motion.div className={styles.imagePlane} style={reduceMotion ? undefined : { rotateX, rotateY, transformPerspective: 900 }}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) calc(100vw - 40px), (max-width: 960px) 50vw, 40vw"
            // Every picture fills its card edge to edge, the "Floating product style" one included.
            className={styles.photo}
            style={product.imagePosition ? { objectPosition: product.imagePosition } : undefined}
          />
        </motion.div>
      </div>
      <div className={styles.cardBody}>
        <h3>{product.name}</h3>
      </div>
    </motion.article>
  );
}

/** Product cards are managed in the admin panel under Featured Products. */
export function FeaturedProducts({ products }: { products: FeaturedProductCard[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <section id="featured-products" className={styles.section} aria-labelledby="featured-products-title">
      <div className="roofer-container">
        <motion.div
          data-reveal
          className={styles.heading}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease: EASE }}
        >
          <div>
            {/* Desktop: "Great things come" / "in thoughtful packaging." Phones: "Great things" / "come in thoughtful packaging." */}
            <h2 id="featured-products-title">Great things<br className={styles.mobileBreak} /> come <br className={styles.desktopBreak} />in <span>thoughtful packaging.</span></h2>
          </div>
        </motion.div>

        {products.length > 0 && (
          <>
            <div className={styles.grid}>
              {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
            </div>

            <hr className={styles.divider} aria-hidden="true" />
          </>
        )}

        <FeaturedEnquiry />
      </div>
    </section>
  );
}
