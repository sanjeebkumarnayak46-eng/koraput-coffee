"use client";

import React, { useState } from "react";
import Image from "next/image";
import { STORY_CHAPTERS } from "@/data/coffeeData";

export function PlantationStory() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = STORY_CHAPTERS[activeIndex];

  return (
    <section
      id="story"
      className="section-surface relative overflow-hidden bg-gradient-to-b from-espresso-void via-forest-deep to-espresso-deep py-28 md:py-36"
    >
      {/* Subtle forest ambient glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/4 h-[520px] w-[520px] -translate-y-1/2 rounded-full bg-forest-pine/25 blur-[130px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 bottom-10 h-[440px] w-[440px] rounded-full bg-gold-antique/8 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative z-30 mx-auto max-w-7xl px-6 md:px-10 lg:px-14">
        {/* Section Opening */}
        <div className="reveal-up mb-16 max-w-3xl md:mb-24">
          <div className="mb-5 flex items-center gap-4">
            <span className="h-px w-8 bg-gold-warm/70" />
            <span className="eyebrow">Plantation Storytelling</span>
          </div>
          <h2 className="font-display text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[1.03] font-light text-ivory-parchment">
            Shaped by morning fog,{" "}
            <span className="italic text-gold-champagne">
              red laterite earth
            </span>
            , and patient hands.
          </h2>
        </div>

        {/* Interactive Split Editorial Layout */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Chapter Selector List */}
          <div className="flex flex-col divide-y divide-gold-warm/15 border-y border-gold-warm/15 lg:col-span-6">
            {STORY_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`reveal-up group py-8 text-left transition-all duration-500 ${
                    isActive ? "pl-3 md:pl-5" : "opacity-65 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-4">
                      <span
                        className={`font-display text-lg transition-colors duration-300 ${
                          isActive ? "text-gold-warm" : "text-ivory-dim"
                        }`}
                      >
                        {chapter.index}
                      </span>
                      <span className="eyebrow text-[0.65rem] tracking-[0.26em] text-ivory-muted">
                        {chapter.label}
                      </span>
                    </div>
                    <span
                      className={`font-display text-xl transition-colors md:text-2xl ${
                        isActive ? "text-gold-champagne" : "text-ivory-muted"
                      }`}
                    >
                      {chapter.metric}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-light text-ivory-parchment md:text-3xl">
                    {chapter.title}
                  </h3>

                  <div
                    className={`grid transition-all duration-500 ease-out ${
                      isActive
                        ? "mt-4 grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <p className="overflow-hidden text-sm leading-relaxed font-light text-ivory-parchment/76 md:text-[0.95rem]">
                      {chapter.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Crossfading Cinematic Frame */}
          <div className="reveal-up lg:sticky lg:top-28 lg:col-span-6">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-gold-warm/20 bg-espresso-rich sm:aspect-[16/11] lg:aspect-[4/5]">
              {STORY_CHAPTERS.map((chapter, idx) => (
                <div
                  key={chapter.id}
                  className={`absolute inset-0 transition-all duration-700 ease-out ${
                    idx === activeIndex
                      ? "scale-100 opacity-100"
                      : "scale-[1.04] opacity-0"
                  }`}
                >
                  <Image
                    src={chapter.image}
                    alt={chapter.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso-void/90 via-espresso-void/20 to-transparent" />
                </div>
              ))}

              {/* Quiet Editorial Caption Plate */}
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-9">
                <div className="mb-3 flex items-center justify-between text-[0.65rem] tracking-[0.26em] text-gold-warm uppercase">
                  <span>{active.label}</span>
                  <span>{active.index} / 04</span>
                </div>
                <div className="gold-rule-left mb-4" />
                <p className="font-display text-3xl font-light text-ivory-parchment md:text-4xl">
                  {active.metric}
                </p>
                <p className="mt-1 text-xs tracking-[0.2em] text-ivory-muted uppercase">
                  {active.metricLabel}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Landscape Interlude Quote */}
        <div className="reveal-up mt-24 border-t border-gold-warm/15 pt-14 text-center md:mt-32">
          <p className="mx-auto max-w-3xl font-display text-2xl leading-snug font-light italic text-ivory-parchment/90 md:text-4xl">
            &ldquo;Before the valley wakes, the fog lingers between silver oaks —
            holding every cherry in cool stillness until sweetness turns deep as
            amber.&rdquo;
          </p>
          <span className="eyebrow mt-6 block text-gold-warm/80">
            Deomali Ridge Journal · Winter Harvest
          </span>
        </div>
      </div>
    </section>
  );
}
