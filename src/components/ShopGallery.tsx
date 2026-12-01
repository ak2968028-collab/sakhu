"use client";

import { useState } from "react";
import { ExternalLink, Images, X } from "lucide-react";
import { SHOP_INFO, SHOP_PHOTOS, type ShopPhoto } from "@/data/shop";

export function ShopGallery() {
  const [selected, setSelected] = useState<ShopPhoto | null>(null);

  return (
    <section id="gallery" className="py-14">
      <div className="mx-auto w-[min(1160px,92%)]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#4a2c18] sm:text-3xl">Shop Wood Photo Gallery</h2>
            <p className="mt-1 text-sm text-[#655344]">
              Photos of our Desi Sakhu wood stock, door frames, and window frames from Google Maps.
            </p>
          </div>
          <a
            href={SHOP_INFO.mapsShortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[#e3d5c3] bg-white px-4 py-2 text-sm font-semibold text-[#4a2c18] transition hover:bg-[#f3eadc]"
          >
            <ExternalLink className="h-4 w-4" />
            Open Photos on Google Maps
          </a>
        </div>

        {SHOP_PHOTOS.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-[#d4bfa4] bg-white p-8 text-center">
            <Images className="mx-auto mb-3 h-10 w-10 text-[#b97a45]" />
            <h3 className="text-lg font-bold text-[#4a2c18]">
              Google Maps Photos Ready to Import
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-[#655344]">
              Enable Chrome remote debugging (<code className="rounded bg-[#f3eadc] px-1.5 py-0.5 text-xs">chrome://inspect/#remote-debugging</code>) so we can pull all photos directly from your Google Maps link, or drop image files into <code className="rounded bg-[#f3eadc] px-1.5 py-0.5 text-xs">public/photos/</code> and list them in <code className="rounded bg-[#f3eadc] px-1.5 py-0.5 text-xs">src/data/shop.ts</code>.
            </p>
            <a
              href={SHOP_INFO.mapsShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#a64b1e] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#883b15]"
            >
              View Your Shop on Google Maps
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {SHOP_PHOTOS.map((photo, index) => (
              <button
                key={`${photo.src}-${index}`}
                type="button"
                onClick={() => setSelected(photo)}
                className="group cursor-pointer overflow-hidden rounded-xl border border-[#e3d5c3] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#f3eadc]">
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="px-3.5 py-2.5 text-xs font-medium text-[#655344]">
                  {photo.caption}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/85 p-5"
          onClick={() => setSelected(null)}
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Close photo"
            className="fixed right-5 top-5 grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="max-w-4xl text-center text-white" onClick={(e) => e.stopPropagation()}>
            <img
              src={selected.src}
              alt={selected.caption}
              className="max-h-[78vh] w-auto rounded-xl object-contain"
            />
            <p className="mt-3 text-sm text-[#e4c4a2]">{selected.caption}</p>
          </div>
        </div>
      )}
    </section>
  );
}
