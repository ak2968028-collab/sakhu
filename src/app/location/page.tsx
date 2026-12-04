import { Clock, IndianRupee, Landmark, MapPin, Phone } from "lucide-react";
import { SHOP_INFO } from "@/data/shop";

export default function LocationPage() {
  return (
    <div className="mx-auto w-[min(1000px,94%)] space-y-4 py-4 sm:py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-[#4a2c18] sm:text-2xl">Shop Location</h1>
        <span className="text-xs font-semibold text-[#655344]">GSTIN: {SHOP_INFO.gstin}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#e3d5c3] bg-white p-4 sm:p-5">
            <h2 className="text-base font-bold text-[#4a2c18]">{SHOP_INFO.name}</h2>
            <ul className="mt-3 space-y-2.5 text-xs sm:text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#a64b1e]" />
                <span className="text-[#655344]">{SHOP_INFO.address}</span>
              </li>
              {SHOP_INFO.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#a64b1e]" />
                  <a
                    href={`tel:${SHOP_INFO.phone.replace(/\s+/g, "")}`}
                    className="font-semibold text-[#a64b1e]"
                  >
                    {SHOP_INFO.phone}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#a64b1e]" />
                <span className="text-[#655344]">{SHOP_INFO.hours}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <IndianRupee className="h-4 w-4 shrink-0 text-[#a64b1e]" />
                <span className="text-[#655344]">
                  ₹{SHOP_INFO.ratePerUnit.toLocaleString("en-IN")} / sq.ft (Desi Sakhu)
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#e3d5c3] bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#4a2c18]">
              <Landmark className="h-4 w-4 text-[#a64b1e]" />
              Bank Details
            </div>
            <div className="mt-2 space-y-1 text-xs text-[#655344]">
              <div>
                <strong className="text-[#241911]">A/C No:</strong> {SHOP_INFO.bankDetails.accountNumber}
              </div>
              <div>
                <strong className="text-[#241911]">IFSC:</strong> {SHOP_INFO.bankDetails.ifscCode}
              </div>
              <div>
                <strong className="text-[#241911]">Name:</strong> {SHOP_INFO.bankDetails.accountName}
              </div>
              <div>
                <strong className="text-[#241911]">Branch:</strong> {SHOP_INFO.bankDetails.branchAddress}
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#e3d5c3] bg-white p-1.5">
          <iframe
            src={SHOP_INFO.mapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[300px] w-full rounded-xl border-0 sm:h-[360px]"
            title="M/S Mohd. Iliyas Suhail Alam Shop Location"
          />
        </div>
      </div>
    </div>
  );
}
