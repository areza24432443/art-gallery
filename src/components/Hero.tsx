"use client";

import Image from "next/image";
import Link from "next/link";

import {
  useEffect,
  useState,
} from "react";

type HeroSlide = {
  id: number;
  title: string;
  description: string;
  category: string;
  artist: string;
  image: string;
};

const heroSlides: HeroSlide[] = [
  {
    id: 1,
    title: "Discover Original Paintings",
    description:
      "Explore unique paintings created by independent artists from around the world.",
    category: "Painting",
    artist: "Emma Wilson",
    image: "/hero/painting.jpeg",
  },

  {
    id: 2,
    title: "Explore Modern Sculptures",
    description:
      "Discover handmade sculptures designed for modern and creative spaces.",
    category: "Sculpture",
    artist: "Daniel Lee",
    image: "/hero/scalpture.jpeg",
  },

  {
    id: 3,
    title: "Traditional & Modern Calligraphy",
    description:
      "Discover beautiful calligraphy artworks combining tradition and modern design.",
    category: "Calligraphy",
    artist: "Sara Rahimi",
    image: "/hero/calligraphy.jpeg",
  },
];

export default function Hero() {
  const [
    currentSlide,
    setCurrentSlide,
  ] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide(
        (current) =>
          (current + 1) %
          heroSlides.length
      );
    }, 5000);

    return () =>
      clearInterval(interval);
  }, []);

  const slide =
    heroSlides[currentSlide];

  const nextSlide = () => {
    setCurrentSlide(
      (current) =>
        (current + 1) %
        heroSlides.length
    );
  };

  const previousSlide = () => {
    setCurrentSlide(
      (current) =>
        current === 0
          ? heroSlides.length - 1
          : current - 1
    );
  };

  return (
    <section className="relative overflow-hidden bg-sky-500 text-black">
      <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">

          {/* LEFT SIDE */}

          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-gray-400">
              Featured Category
            </p>

            <p className="mt-3 text-lg">
              {slide.category}
            </p>

            <h1 className="text-4xl md:text-6xl font-bold mt-4 leading-tight">
              {slide.title}
            </h1>

            <p className="text-gray-300 mt-6 text-lg leading-8 max-w-xl">
              {slide.description}
            </p>

            <div className="mt-6">
              <p className="text-gray-400 text-sm">
                Featured Artist
              </p>

              <p className="text-xl font-semibold mt-1">
                {slide.artist}
              </p>
            </div>

            <div className="flex gap-4 mt-8">
              <Link
                href={`/products?category=${slide.category}`}
                className="bg-white text-black px-6 py-3 rounded-lg font-medium"
              >
                Explore {slide.category}
              </Link>

              <Link
                href="/products"
                className="border border-white px-6 py-3 rounded-lg"
              >
                View All Art
              </Link>
            </div>
          </div>

          {/* RIGHT IMAGE */}

          <div className="relative h-[420px] md:h-[520px] rounded-2xl overflow-hidden">
            <Image
              key={slide.id}
              src={slide.image}
              alt={slide.title}
              fill
              priority
              className="object-cover animate-[fadeIn_0.7s_ease-in-out]"
            />

            <div className="absolute inset-0 bg-black/20" />

            <div className="absolute bottom-6 left-6 bg-black/60 backdrop-blur-sm rounded-xl px-5 py-4">
              <p className="text-sm text-gray-300">
                Category
              </p>

              <p className="font-semibold">
                {slide.category}
              </p>

              <p className="text-sm text-gray-300 mt-2">
                Artist
              </p>

              <p className="font-semibold">
                {slide.artist}
              </p>
            </div>
          </div>
        </div>

        {/* CONTROLS */}

        <div className="flex items-center justify-between mt-10">
          <div className="flex gap-3">
            {heroSlides.map(
              (_, index) => (
                <button
                  key={index}
                  onClick={() =>
                    setCurrentSlide(index)
                  }
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentSlide === index
                      ? "w-10 bg-white"
                      : "w-2 bg-gray-500"
                  }`}
                  aria-label={`Go to slide ${
                    index + 1
                  }`}
                />
              )
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={previousSlide}
              className="border border-gray-600 rounded-full w-11 h-11"
            >
              ←
            </button>

            <button
              onClick={nextSlide}
              className="border border-gray-600 rounded-full w-11 h-11"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}