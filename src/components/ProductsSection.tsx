"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, ShoppingBag } from "lucide-react";
import { formatInr, ProductItem, PRODUCTS } from "@/data/coffeeData";

interface ProductsSectionProps {
  onAddProduct: (
    product: ProductItem,
    weight: string,
    grind: string,
    unitPrice: number
  ) => void;
}

const WEIGHT_MULTIPLIER: Record<string, number> = {
  "250 g": 1,
  "500 g": 1.88,
  "1 kg": 3.55,
  "600 ml Set": 1,
  "3 × 100 g": 1,
};

function ProductCard({
  product,
  onAddProduct,
}: {
  product: ProductItem;
  onAddProduct: ProductsSectionProps["onAddProduct"];
}) {
  const [weight, setWeight] = useState(product.weightOptions[0]);
  const [grind, setGrind] = useState(product.grindOptions[0]);
  const [justAdded, setJustAdded] = useState(false);

  const multiplier = WEIGHT_MULTIPLIER[weight] ?? 1;
  const price = Math.round((product.priceInr * multiplier) / 10) * 10;

  const handleAdd = () => {
    onAddProduct(product, weight, grind, price);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="reveal-up group flex flex-col overflow-hidden rounded-sm border border-gold-warm/15 bg-espresso-deep/85 backdrop-blur-md transition-all duration-500 hover:border-gold-warm/40">
      {/* Studio Photography */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-espresso-void">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-deep via-transparent to-espresso-void/25" />

        {product.badge && (
          <span className="absolute top-4 left-4 rounded-full border border-gold-warm/40 bg-espresso-void/75 px-3 py-1 text-[0.6rem] font-medium tracking-[0.22em] text-gold-champagne uppercase backdrop-blur-md">
            {product.badge}
          </span>
        )}
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-6">
        <span className="text-[0.62rem] tracking-[0.24em] text-gold-warm uppercase">
          {product.category}
        </span>
        <h3 className="mt-1.5 font-display text-2xl font-light text-ivory-parchment">
          {product.name}
        </h3>
        <p className="mt-1 text-xs text-ivory-dim">{product.subtitle}</p>

        <p className="mt-4 text-xs leading-relaxed font-light text-ivory-muted">
          {product.description}
        </p>

        {/* Option Selectors */}
        <div className="mt-5 space-y-3 border-t border-gold-warm/12 pt-4">
          {product.weightOptions.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {product.weightOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setWeight(opt)}
                  className={`rounded-full px-3 py-1 text-[0.62rem] tracking-[0.14em] uppercase transition-all ${
                    weight === opt
                      ? "bg-gold-warm text-espresso-void font-semibold"
                      : "border border-gold-warm/20 text-ivory-muted hover:border-gold-warm/50 hover:text-ivory-parchment"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {product.grindOptions.length > 1 && (
            <label className="block">
              <span className="sr-only">Grind option for {product.name}</span>
              <select
                value={grind}
                onChange={(e) => setGrind(e.target.value)}
                className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/70 px-3 py-2 text-[0.72rem] text-ivory-parchment/90 focus:border-gold-warm focus:outline-none"
              >
                {product.grindOptions.map((opt) => (
                  <option key={opt} value={opt} className="bg-espresso-deep">
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {/* Price + Action */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          <span className="font-display text-2xl text-gold-champagne">
            {formatInr(price)}
          </span>
          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[0.64rem] font-semibold tracking-[0.2em] uppercase transition-all duration-300 ${
              justAdded
                ? "bg-forest-pine text-ivory-parchment border border-forest-sage"
                : "border border-gold-warm/40 bg-transparent text-gold-champagne hover:bg-gold-warm hover:text-espresso-void"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductsSection({ onAddProduct }: ProductsSectionProps) {
  return (
    <section
      id="products"
      className="section-surface relative overflow-hidden bg-gradient-to-b from-espresso-void via-espresso-umber/30 to-espresso-void py-28 md:py-36"
    >
      <div
        className="pointer-events-none absolute top-1/3 right-0 h-[500px] w-[500px] rounded-full bg-gold-warm/6 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative z-30 mx-auto max-w-7xl px-6 md:px-10 lg:px-14">
        <div className="reveal-up mb-14 flex flex-col items-start justify-between gap-6 md:mb-18 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-8 bg-gold-warm/70" />
              <span className="eyebrow">Premium Coffee Products</span>
            </div>
            <h2 className="font-display text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.03] font-light text-ivory-parchment">
              Vessels &amp; harvests{" "}
              <span className="italic text-gold-champagne">
                roasted to order.
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed font-light text-ivory-muted md:text-right">
            Dispatched within 48 hours of roasting from Odisha, sealed with
            one-way degassing valves to guard peak mountain aroma.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddProduct={onAddProduct}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
