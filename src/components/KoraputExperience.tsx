"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ProductItem, SignatureCoffee } from "@/data/coffeeData";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { RitualStage } from "./RitualStage";
import { PlantationStory } from "./PlantationStory";
import { SignatureCollection } from "./SignatureCollection";
import { ProductsSection } from "./ProductsSection";
import { CheckoutSection } from "./CheckoutSection";
import { OriginStory } from "./OriginStory";
import { ContactSection } from "./ContactSection";
import { CartDrawer, CartItem } from "./CartDrawer";

const CoffeeScene = dynamic(
  () => import("./CoffeeScene").then((mod) => mod.CoffeeScene),
  { ssr: false }
);

export function KoraputExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Hero entrance timeline
      gsap.from(".hero-reveal", {
        y: 34,
        opacity: 0,
        duration: 1.05,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
      });

      // Subtle cinematic scroll parallax on hero landscape backdrop
      gsap.to(".hero-bg", {
        yPercent: 14,
        ease: "none",
        scrollTrigger: {
          trigger: "#top",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Editorial reveal on scroll for every section
      gsap.utils.toArray<HTMLElement>(".reveal-up").forEach((el) => {
        gsap.from(el, {
          y: 32,
          opacity: 0,
          duration: 0.9,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const addOrIncrement = (item: Omit<CartItem, "quantity">) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === item.key);
      if (existing) {
        return prev.map((i) =>
          i.key === item.key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const handleAddSignature = (coffee: SignatureCoffee) => {
    addOrIncrement({
      key: `sig-${coffee.id}`,
      productId: coffee.id,
      type: "signature",
      name: coffee.name,
      variant: `250 g · ${coffee.roast} Roast`,
      image: coffee.image,
      priceInr: coffee.priceInr,
    });
    setCartOpen(true);
  };

  const handleQuickAddSignature = (coffee: SignatureCoffee) => {
    addOrIncrement({
      key: `sig-${coffee.id}`,
      productId: coffee.id,
      type: "signature",
      name: coffee.name,
      variant: `250 g · ${coffee.roast} Roast`,
      image: coffee.image,
      priceInr: coffee.priceInr,
    });
  };

  const handleAddProduct = (
    product: ProductItem,
    weight: string,
    grind: string,
    unitPrice: number
  ) => {
    addOrIncrement({
      key: `prod-${product.id}-${weight}-${grind}`,
      productId: product.id,
      type: "product",
      weight,
      grind,
      name: product.name,
      variant:
        product.grindOptions.length > 1 ? `${weight} · ${grind}` : weight,
      image: product.image,
      priceInr: unitPrice,
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemove = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div ref={containerRef} className="relative min-h-screen bg-espresso-void">
      {/* Persistent Scroll-Choreographed 3D Coffee Cup & Floating Beans */}
      <CoffeeScene />

      <Navbar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main className="relative">
        <HeroSection />
        <RitualStage />
        <PlantationStory />
        <SignatureCollection onAddSignatureToCart={handleAddSignature} />
        <ProductsSection onAddProduct={handleAddProduct} />
        <CheckoutSection
          items={cartItems}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemove}
          onClear={() => setCartItems([])}
          onQuickAddSignature={handleQuickAddSignature}
          onQuickAddProduct={handleAddProduct}
        />
        <OriginStory />
      </main>

      <ContactSection />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
      />
    </div>
  );
}
