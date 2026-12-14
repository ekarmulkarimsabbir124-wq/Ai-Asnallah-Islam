import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCategory, SiteSettings } from '../types/ecommerce';

interface HeroBannerProps {
  siteSettings: SiteSettings;
  onExploreCategory: (category: ProductCategory) => void;
}

export function HeroBanner({ siteSettings, onExploreCategory }: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const slides = siteSettings.heroSlides;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (!slides || slides.length === 0) return null;

  const safeIndex = activeIndex % slides.length;
  const currentSlide = slides[safeIndex];

  return (
    <section className="w-full bg-white pt-4 sm:pt-5 pb-6">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
        <div
          onClick={() => onExploreCategory(currentSlide.targetCategory || 'সব পণ্য')}
          className="group relative w-full h-[220px] sm:h-[360px] lg:h-[430px] rounded-sm overflow-hidden shadow-sm cursor-pointer bg-amber-50 border border-amber-100"
        >
          <img
            src={currentSlide.image}
            alt={`${currentSlide.headline} ${currentSlide.highlight}`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.015]"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-amber-950/10 via-amber-500/20 to-[#d49617]/85" />

          <div className="absolute top-4 right-5 sm:top-6 sm:right-8 text-right pointer-events-none select-none">
            <div className="font-brand text-xs sm:text-base font-bold tracking-[0.06em] text-amber-950/85">
              {siteSettings.brandName}
            </div>
            {siteSettings.brandSub && (
              <div className="text-[7px] sm:text-[9px] tracking-[0.32em] text-amber-950/70 uppercase">
                {siteSettings.brandSub}
              </div>
            )}
          </div>

          <div className="absolute inset-y-0 right-5 sm:right-12 lg:right-16 flex flex-col justify-center items-end text-right max-w-[60%] sm:max-w-[52%]">
            <h1 className="font-bengali font-bold text-neutral-950 leading-[1.08] tracking-tight text-2xl sm:text-5xl lg:text-[58px] drop-shadow-[0_2px_8px_rgba(255,255,255,0.45)]">
              <span className="block">{currentSlide.headline}</span>
              <span className="block mt-1 text-neutral-900">{currentSlide.highlight}</span>
            </h1>

            <svg
              viewBox="0 0 120 44"
              className="w-20 sm:w-28 h-8 sm:h-11 text-white/95 mt-1 sm:mt-2 mr-2 drop-shadow-sm"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M110 38C76 38 42 29 14 8M14 8L28 6M14 8L18 22"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="absolute bottom-3 left-3 sm:bottom-5 sm:left-5">
            <span
              className="inline-flex items-center gap-1.5 text-white text-[10px] sm:text-xs font-semibold px-3 py-1 rounded-full shadow-sm"
              style={{ backgroundColor: siteSettings.accentColor }}
            >
              {siteSettings.brandName}
            </span>
          </div>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
                }}
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/35 hover:bg-black/65 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => (prev + 1) % slides.length);
                }}
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/35 hover:bg-black/65 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div
                className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/80 backdrop-blur-xs px-2.5 py-1 rounded-full"
                onClick={(e) => e.stopPropagation()}
              >
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === safeIndex
                        ? 'w-4 bg-neutral-900'
                        : 'w-2 bg-neutral-400 hover:bg-neutral-600'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
