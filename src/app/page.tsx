import { MapPin, Phone, Clock, IndianRupee } from "lucide-react";
import { SHOP_INFO } from "@/data/shop";
import { WoodCatalogGrid } from "@/components/WoodCatalogGrid";
import { TimberCalculator } from "@/components/TimberCalculator";
import { ShopGallery } from "@/components/ShopGallery";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="no-print sticky top-0 z-40 border-b border-[#e3d5c3] bg-[#faf6f0]/95 backdrop-blur-md">
        <div className="mx-auto flex w-[min(1160px,92%)] items-center justify-between gap-4 py-3.5">
          <a href="#top" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#4a2c18] to-[#b97a45] text-sm font-extrabold tracking-wider text-white">
              SW
            </div>
            <div>
              <strong className="block text-sm font-bold leading-tight text-[#241911] sm:text-base">
                {SHOP_INFO.name}
              </strong>
              <span className="block text-xs text-[#655344]">{SHOP_INFO.tagline}</span>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-semibold text-[#241911] md:flex">
            <a href="#woods" className="hover:text-[#a64b1e]">
              Our Wood
            </a>
            <a href="#calculator" className="hover:text-[#a64b1e]">
              Draw &amp; Price
            </a>
            <a href="#quotation-sheet" className="hover:text-[#a64b1e]">
              Quotation
            </a>
            <a href="#gallery" className="hover:text-[#a64b1e]">
              Shop Photos
            </a>
            <a href="#location" className="hover:text-[#a64b1e]">
              Location
            </a>
            <a
              href="#calculator"
              className="rounded-xl bg-[#a64b1e] px-4 py-2 text-white transition hover:bg-[#883b15]"
            >
              Draw Frame
            </a>
          </nav>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="no-print border-b border-[#e3d5c3] bg-gradient-to-b from-[#f5ecdf] to-[#faf6f0] py-12 sm:py-16">
          <div className="mx-auto grid w-[min(1160px,92%)] items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="mb-4 inline-flex items-center rounded-full bg-[#ead9c3] px-3.5 py-1 text-xs font-bold text-[#4a2c18]">
                Desi Sakhu (Sal Wood) • Door &amp; Window Specialist
              </div>
              <h1 className="text-3xl font-extrabold leading-tight text-[#4a2c18] sm:text-5xl">
                Original Desi Sakhu Wood for Doors, Windows &amp; Chaukhat
              </h1>
              <p className="mt-4 max-w-xl text-base text-[#655344] sm:text-lg">
                Seasoned, high-density Desi Sakhu timber cut to exact size for door frames,
                window frames, and custom planks. Draw your frame shape below and get instant pricing.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#calculator"
                  className="rounded-xl bg-[#a64b1e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#883b15]"
                >
                  Draw Your Frame &amp; Get Price
                </a>
                <a
                  href={SHOP_INFO.mapsShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[#e3d5c3] bg-white px-5 py-3 text-sm font-bold text-[#4a2c18] transition hover:bg-[#f3eadc]"
                >
                  View Shop on Google Maps
                </a>
              </div>
            </div>

            <div className="rounded-2xl bg-[#4a2c18] p-7 text-white shadow-xl">
              <div className="text-xs font-bold uppercase tracking-widest text-[#e4c4a2]">
                Current Desi Sakhu Rate
              </div>
              <div className="mt-1 text-4xl font-extrabold">
                ₹{SHOP_INFO.ratePerUnit.toLocaleString("en-IN")}{" "}
                <span className="text-base font-medium text-[#e4c4a2]">/ sq.ft (CFT)</span>
              </div>
              <p className="mt-2 text-sm text-[#f6eadc]">
                Dense, termite-resistant heartwood built for lifelong doors and windows.
              </p>
              <div className="mt-5 border-t border-white/15 pt-4 text-sm text-[#f6eadc]">
                <div>Sample piece: <strong>7 ft long × 5&quot; width × 3&quot; breadth</strong></div>
                <div className="mt-1.5 text-lg font-bold text-[#ffd7a8]">
                  Price: ₹3,281.25
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Wood Catalog */}
        <section id="woods" className="no-print py-14">
          <div className="mx-auto w-[min(1160px,92%)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#4a2c18] sm:text-3xl">
                All Wood &amp; Frame Work Available at Our Shop
              </h2>
              <p className="mt-1 text-sm text-[#655344]">
                Desi Sakhu (Sal) timber cut to your exact length, width, and thickness.
              </p>
            </div>
            <WoodCatalogGrid />
          </div>
        </section>

        {/* Interactive Frame Drawer & Price Calculator */}
        <TimberCalculator />

        {/* Shop Photos */}
        <div className="no-print">
          <ShopGallery />
        </div>

        {/* Location */}
        <section id="location" className="no-print border-t border-[#e3d5c3] bg-[#f3eadc] py-14">
          <div className="mx-auto w-[min(1160px,92%)]">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#4a2c18] sm:text-3xl">Visit Our Wood Shop</h2>
              <p className="mt-1 text-sm text-[#655344]">
                Inspect Desi Sakhu wood quality in person or get custom door &amp; window measurements.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#e3d5c3] bg-white p-6">
                <h3 className="text-xl font-bold text-[#4a2c18]">{SHOP_INFO.name}</h3>
                <p className="mt-0.5 text-xs font-semibold text-[#655344]">GSTIN: {SHOP_INFO.gstin}</p>
                <ul className="my-5 space-y-3.5 text-sm">
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#a64b1e]" />
                    <div>
                      <strong className="block text-xs uppercase tracking-wide text-[#4a2c18]">
                        Address
                      </strong>
                      <span className="text-[#655344]">{SHOP_INFO.address}</span>
                    </div>
                  </li>
                  {SHOP_INFO.phone && (
                    <li className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#a64b1e]" />
                      <div>
                        <strong className="block text-xs uppercase tracking-wide text-[#4a2c18]">
                          Phone
                        </strong>
                        <a
                          href={`tel:${SHOP_INFO.phone.replace(/\s+/g, "")}`}
                          className="font-semibold text-[#a64b1e] hover:underline"
                        >
                          {SHOP_INFO.phone}
                        </a>
                      </div>
                    </li>
                  )}
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#a64b1e]" />
                    <div>
                      <strong className="block text-xs uppercase tracking-wide text-[#4a2c18]">
                        Hours
                      </strong>
                      <span className="text-[#655344]">{SHOP_INFO.hours}</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <IndianRupee className="mt-0.5 h-4 w-4 shrink-0 text-[#a64b1e]" />
                    <div>
                      <strong className="block text-xs uppercase tracking-wide text-[#4a2c18]">
                        Standard Rate
                      </strong>
                      <span className="text-[#655344]">
                        ₹{SHOP_INFO.ratePerUnit.toLocaleString("en-IN")} per sq.ft (CFT) — Desi Sakhu
                      </span>
                    </div>
                  </li>
                </ul>

                <a
                  href={SHOP_INFO.mapsShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#a64b1e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#883b15]"
                >
                  Get Directions on Google Maps
                </a>
              </div>

              <div className="grid min-h-[280px] place-items-center rounded-2xl border border-[#e3d5c3] bg-white p-6 text-center">
                {SHOP_INFO.mapsEmbedUrl ? (
                  <iframe
                    src={SHOP_INFO.mapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full min-h-[260px] w-full rounded-xl border-0"
                    title="Shop Location Map"
                  />
                ) : (
                  <div>
                    <MapPin className="mx-auto mb-2 h-8 w-8 text-[#a64b1e]" />
                    <h4 className="text-base font-bold text-[#4a2c18]">Shop Location on Google Maps</h4>
                    <p className="mt-1 max-w-sm text-sm text-[#655344]">
                      Open our exact Google Maps pin for turn-by-turn directions and shop photos.
                    </p>
                    <a
                      href={SHOP_INFO.mapsShortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#e3d5c3] bg-[#faf6f0] px-4 py-2 text-sm font-bold text-[#4a2c18] hover:bg-[#f3eadc]"
                    >
                      Open Google Maps Pin
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="no-print border-t border-[#e3d5c3] py-6 text-center text-xs text-[#655344]">
        {SHOP_INFO.name} • Desi Sakhu Doors, Windows &amp; Chaukhat Timber
      </footer>
    </div>
  );
}
