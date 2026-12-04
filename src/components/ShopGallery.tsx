"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import type { ShopPhoto } from "@/data/shop";

const PAGE_SIZE = 12;

export function ShopGallery({ photos }: { photos: ShopPhoto[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const visiblePhotos = photos.slice(0, visibleCount);
  const remaining = Math.max(0, photos.length - visibleCount);
  const selected = selectedIndex !== null ? photos[selectedIndex] : null;

  const goPrev = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length);
  };

  const goNext = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((selectedIndex + 1) % photos.length);
  };

  return (
    <section id="gallery" className="py-6 sm:py-10">
      <div className="mx-auto w-[min(1160px,94%)]">
        <div className="mb-3 flex items-center justify-between gap-2 sm:mb-5">
          <h2 className="text-lg font-bold text-[#4a2c18] sm:text-2xl">
            Wood Catalogue ({photos.length})
          </h2>
          <span className="text-[11px] font-semibold text-[#655344]">Tap photo to zoom</span>
        </div>

        {photos.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-[#d4bfa4] bg-white p-8 text-center">
            <Images className="mx-auto mb-3 h-10 w-10 text-[#b97a45]" />
            <h3 className="text-lg font-bold text-[#4a2c18]">Shop Photos Coming Soon</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#655344]">
              Place photo files inside <code className="rounded bg-[#f3eadc] px-1.5 py-0.5 text-xs">public/Wood catalogue/</code>.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
              {visiblePhotos.map((photo, index) => (
                <button
                  key={`${photo.src}-${index}`}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className="group cursor-pointer overflow-hidden rounded-xl border border-[#e3d5c3] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#f3eadc]">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="truncate px-2.5 py-2 text-[11px] font-medium text-[#655344] sm:px-3.5 sm:py-2.5 sm:text-xs">
                    {photo.caption}
                  </div>
                </button>
              ))}
            </div>

            {remaining > 0 && (
              <div className="mt-5 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="min-h-[46px] w-full cursor-pointer rounded-xl bg-[#a64b1e] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#883b15] sm:w-auto"
                >
                  Load More Photos ({remaining} left)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(photos.length)}
                  className="min-h-[46px] w-full cursor-pointer rounded-xl border border-[#e3d5c3] bg-white px-5 py-2.5 text-sm font-bold text-[#4a2c18] transition hover:bg-[#f3eadc] sm:w-auto"
                >
                  Show All {photos.length}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {selected && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Close photo"
            className="fixed right-4 top-4 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="relative flex max-w-4xl flex-col items-center text-center text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selected.src}
              alt={selected.caption}
              className="max-h-[72vh] w-auto rounded-xl object-contain"
            />
            <p className="mt-3 text-xs text-[#e4c4a2] sm:text-sm">
              {selected.caption} ({selectedIndex + 1} / {photos.length})
            </p>

            <div className="mt-4 flex items-center gap-4">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
