"use client";

import React from "react";
import Image from "next/image";
import { Leaf, ShieldCheck, Sun } from "lucide-react";
import { HERITAGE_TIMELINE } from "@/data/coffeeData";

const PILLARS = [
  {
    icon: Leaf,
    title: "Wild Forest Biodiversity",
    copy: "Native canopy trees shade every shrub, anchoring soil and sheltering Eastern Ghats birdlife.",
  },
  {
    icon: ShieldCheck,
    title: "Direct Grower Partnerships",
    copy: "Long-term harvest commitments with 180+ indigenous farming families across Koraput.",
  },
  {
    icon: Sun,
    title: "Zero Chemical Accelerants",
    copy: "Rain-fed slopes, organic compost, and patient solar drying on raised bamboo beds.",
  },
];

export function OriginStory() {
  return (
    <section
      id="origin"
      className="section-surface relative overflow-hidden bg-gradient-to-b from-espresso-void via-forest-deep/90 to-espresso-void py-28 md:py-36"
    >
      <div
        className="pointer-events-none absolute bottom-0 left-0 h-[560px] w-[560px] rounded-full bg-forest-pine/20 blur-[150px]"
        aria-hidden="true"
      />

      <div className="relative z-30 mx-auto max-w-7xl px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Photo Collage */}
          <div className="reveal-up lg:col-span-6">
            <div className="relative">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-sm border border-gold-warm/20">
                <Image
                  src="/images/harvest-baskets.jpg"
                  alt="Freshly harvested crimson coffee cherries on Koraput laterite hills"
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-void/65 via-transparent to-transparent" />
              </div>

              {/* Overlapping Inset Frame */}
              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-gold-warm/15 pt-6">
                <div>
                  <span className="font-display text-3xl text-gold-champagne md:text-4xl">
                    180+
                  </span>
                  <span className="mt-1 block text-[0.62rem] tracking-[0.2em] text-ivory-muted uppercase">
                    Partner Families
                  </span>
                </div>
                <div>
                  <span className="font-display text-3xl text-gold-champagne md:text-4xl">
                    1,150m
                  </span>
                  <span className="mt-1 block text-[0.62rem] tracking-[0.2em] text-ivory-muted uppercase">
                    Average Altitude
                  </span>
                </div>
                <div>
                  <span className="font-display text-3xl text-gold-champagne md:text-4xl">
                    86.5+
                  </span>
                  <span className="mt-1 block text-[0.62rem] tracking-[0.2em] text-ivory-muted uppercase">
                    SCA Cup Score
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Narrative & Heritage */}
          <div className="reveal-up lg:col-span-6">
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-8 bg-gold-warm/70" />
              <span className="eyebrow">Our Origin &amp; Brand Story</span>
            </div>
            <h2 className="font-display text-[clamp(2.4rem,4.8vw,4.1rem)] leading-[1.04] font-light text-ivory-parchment">
              Quietly extraordinary{" "}
              <span className="italic text-gold-champagne">
                since the first roots.
              </span>
            </h2>
            <p className="mt-6 text-sm leading-relaxed font-light text-ivory-parchment/78 md:text-[0.98rem]">
              Long before Odisha&apos;s misty southern plateau drew the eye of
              specialty roasters, Koraput&apos;s indigenous communities tended
              wild coffee beneath ancient forest canopies. KORAPUT COFFEE exists
              to honor that living craft — elevating single-origin Indian
              Arabica to the quiet standard of the world&apos;s finest grand
              cru coffees.
            </p>

            {/* Pillars */}
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {PILLARS.map(({ icon: Icon, title, copy }) => (
                <div
                  key={title}
                  className="border-l border-gold-warm/30 pl-4"
                >
                  <Icon className="h-4 w-4 text-gold-warm" />
                  <h3 className="mt-3 font-display text-lg text-ivory-parchment">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed font-light text-ivory-muted">
                    {copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Heritage Timeline */}
        <div className="reveal-up mt-24 border-t border-gold-warm/15 pt-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
            {HERITAGE_TIMELINE.map((item) => (
              <div key={item.year} className="group relative">
                <span className="font-display text-3xl text-gold-warm/90 transition-colors group-hover:text-gold-champagne">
                  {item.year}
                </span>
                <div className="gold-rule-left my-4" />
                <h3 className="font-display text-xl font-light text-ivory-parchment">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed font-light text-ivory-muted">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
