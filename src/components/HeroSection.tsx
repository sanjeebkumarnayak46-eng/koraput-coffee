"use client";

import React from "react";
import Image from "next/image";
import { ArrowDownRight } from "lucide-react";

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-espresso-void"
    >
      {/* Full-bleed misty Koraput hills photograph */}
      <div className="hero-bg absolute inset-0 z-0">
        <Image
          src="/images/hero-hills.jpg"
          alt="Misty dawn over terraced coffee plantations in the Eastern Ghats of Koraput, Odisha"
          fill
          priority
          sizes="100vw"
          className="scale-[1.03] object-cover object-center brightness-[0.68] contrast-[1.08]"
        />
        {/* Layered atmospheric espresso + forest green + golden mist scrims */}
        <div className="absolute inset-0 bg-gradient-to-r from-espresso-void/92 via-espresso-void/62 to-espresso-void/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-void via-transparent to-espresso-void/55" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_46%,rgba(201,164,97,0.16),transparent_52%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_22%_80%,rgba(26,43,32,0.42),transparent_58%)]" />
      </div>

      {/* Hero Content */}
      <div className="relative z-20 mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-between px-6 pt-32 pb-12 md:px-10 lg:px-14 lg:pt-36 lg:pb-14">
        <div className="my-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="hero-reveal mb-7 flex items-center gap-4">
              <span className="h-px w-10 bg-gold-warm/75" />
              <span className="eyebrow">
                Koraput · Odisha · Eastern Ghats
              </span>
            </div>

            <h1 className="hero-reveal font-display text-[clamp(3.3rem,8vw,6.8rem)] leading-[0.94] font-light tracking-[-0.02em] text-ivory-parchment">
              From the Hills.
              <span className="mt-1 block italic text-gold-champagne">
                Into Your Soul.
              </span>
            </h1>

            <p className="hero-reveal mt-8 max-w-xl text-base leading-relaxed font-light text-ivory-parchment/78 md:text-lg">
              Shade-grown single-estate Arabica harvested at 1,150 meters above
              the mist-draped valleys of Koraput. Hand-picked by indigenous
              growers, washed in mountain spring water, and small-batch roasted
              for lingering depth.
            </p>

            <div className="hero-reveal mt-10 flex flex-wrap items-center gap-5">
              <a
                href="#collection"
                className="group inline-flex items-center gap-3 rounded-full bg-gold-warm px-8 py-4 text-[0.72rem] font-semibold tracking-[0.22em] text-espresso-void uppercase transition-all duration-300 hover:bg-gold-champagne"
              >
                Explore Collection
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>

              <a
                href="#ritual"
                className="inline-flex items-center gap-3 rounded-full border border-ivory-parchment/25 bg-espresso-void/30 px-7 py-4 text-[0.72rem] font-medium tracking-[0.22em] text-ivory-parchment uppercase backdrop-blur-md transition-all duration-300 hover:border-gold-warm/65 hover:text-gold-champagne"
              >
                The 3D Ritual
              </a>
            </div>
          </div>

          {/* Right column deliberately kept airy so the 3D coffee cup & floating beans command space */}
          <div
            className="hidden h-[420px] lg:col-span-5 lg:block"
            aria-hidden="true"
          />
        </div>

        {/* Bottom Coordinates & Scroll Cue */}
        <div className="hero-reveal flex flex-wrap items-end justify-between gap-6 border-t border-gold-warm/15 pt-6">
          <div className="flex flex-wrap items-center gap-8 text-[0.68rem] tracking-[0.24em] text-ivory-muted uppercase">
            <div>
              <span className="block text-ivory-dim">Coordinates</span>
              <span className="mt-1 block text-ivory-parchment/90">
                18.8135° N, 82.7123° E
              </span>
            </div>
            <div className="hidden h-7 w-px bg-gold-warm/20 sm:block" />
            <div>
              <span className="block text-ivory-dim">Elevation</span>
              <span className="mt-1 block text-ivory-parchment/90">
                940 – 1,240 m ASL
              </span>
            </div>
            <div className="hidden h-7 w-px bg-gold-warm/20 md:block" />
            <div className="hidden md:block">
              <span className="block text-ivory-dim">Harvest</span>
              <span className="mt-1 block text-ivory-parchment/90">
                Winter Micro-Lots · 2026
              </span>
            </div>
          </div>

          <a
            href="#story"
            className="group flex items-center gap-3 text-[0.66rem] tracking-[0.28em] text-gold-warm/90 uppercase transition-colors hover:text-gold-champagne"
          >
            <span>Scroll to descend</span>
            <span className="relative flex h-9 w-px justify-center bg-gold-warm/25">
              <span className="animate-mist-drift block h-4 w-px bg-gold-warm" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
