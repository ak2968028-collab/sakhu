"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  FileSpreadsheet,
  ListChecks,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { SHOP_INFO } from "@/data/shop";
import { formatINR } from "@/lib/timber";
import type { DrawnWoodBar } from "@/components/ManualFrameDrawer";
import { FrameElevationSvg } from "@/components/FrameElevationSvg";

export interface QuotationItem {
  id: string;
  description: string;
  sizeLine: string;
  sectionLabel: string;
  qty: number;
  unitPrice: number;
  widthLabel?: string;
  heightLabel?: string;
  bars?: DrawnWoodBar[];
  isLive?: boolean;
}

interface TableChunkItem {
  item: QuotationItem;
  serialNo: number;
}

interface A4PagePlan {
  pageNumber: number;
  showHeaderAndBilling: boolean;
  tableRows: TableChunkItem[];
  showGrandTotal: boolean;
  showLayoutHeading: boolean;
  layoutItems: QuotationItem[];
  showBankDetails: boolean;
}

function paginateQuotationPages(items: QuotationItem[]): A4PagePlan[] {
  const PAGE_HEIGHT = 940;
  const HEADER_BILLING_H = 270;
  const CONT_HEADER_H = 75;
  const TABLE_HEAD_H = 38;
  const ROW_H = 52;
  const GRAND_TOTAL_H = 44;
  const LAYOUT_HEAD_H = 34;
  const DIAGRAM_ROW_H = 290;
  const BANK_H = 140;

  const pages: A4PagePlan[] = [];
  const createPage = (isFirst: boolean): A4PagePlan => ({
    pageNumber: pages.length + 1,
    showHeaderAndBilling: isFirst,
    tableRows: [],
    showGrandTotal: false,
    showLayoutHeading: false,
    layoutItems: [],
    showBankDetails: false,
  });

  let current = createPage(true);
  let used = HEADER_BILLING_H;

  if (items.length === 0) {
    used += TABLE_HEAD_H + 64;
  } else {
    let tableOpenOnPage = false;
    items.forEach((item, idx) => {
      const needed = (tableOpenOnPage ? 0 : TABLE_HEAD_H) + ROW_H;
      if (used + needed > PAGE_HEIGHT) {
        pages.push(current);
        current = createPage(false);
        used = CONT_HEADER_H;
        tableOpenOnPage = false;
      }
      if (!tableOpenOnPage) {
        used += TABLE_HEAD_H;
        tableOpenOnPage = true;
      }
      current.tableRows.push({ item, serialNo: idx + 1 });
      used += ROW_H;
    });
  }

  if (used + GRAND_TOTAL_H > PAGE_HEIGHT) {
    pages.push(current);
    current = createPage(false);
    used = CONT_HEADER_H;
  }
  current.showGrandTotal = true;
  used += GRAND_TOTAL_H;

  if (items.length > 0) {
    if (used + LAYOUT_HEAD_H + DIAGRAM_ROW_H > PAGE_HEIGHT) {
      pages.push(current);
      current = createPage(false);
      used = CONT_HEADER_H;
    }
    current.showLayoutHeading = true;
    used += LAYOUT_HEAD_H;

    for (let i = 0; i < items.length; i += 2) {
      const pair = items.slice(i, i + 2);
      if (used + DIAGRAM_ROW_H > PAGE_HEIGHT) {
        pages.push(current);
        current = createPage(false);
        used = CONT_HEADER_H;
        current.showLayoutHeading = true;
        used += LAYOUT_HEAD_H;
      }
      current.layoutItems.push(...pair);
      used += DIAGRAM_ROW_H;
    }
  }

  if (used + BANK_H > PAGE_HEIGHT) {
    pages.push(current);
    current = createPage(false);
    used = CONT_HEADER_H;
  }
  current.showBankDetails = true;
  pages.push(current);

  return pages;
}

export function QuotationBuilder({
  items,
  onAddItem,
  onRemoveItem,
  onClear,
  onUpdateItem,
}: {
  items: QuotationItem[];
  onAddItem: (item: Omit<QuotationItem, "id">) => void;
  onRemoveItem: (id: string) => void;
  onClear: () => void;
  onUpdateItem: (id: string, patch: Partial<QuotationItem>) => void;
}) {
  // Print preview stays hidden initially until the user clicks "Show Print View"
  const [showPrintView, setShowPrintView] = useState(false);

  const [quotationNo, setQuotationNo] = useState("");
  const [quotationDate, setQuotationDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  const [showQuickRow, setShowQuickRow] = useState(false);
  const [quickDesc, setQuickDesc] = useState("Wooden Door");
  const [quickSize, setQuickSize] = useState("7'-0\" × 3'-6\"");
  const [quickSection, setQuickSection] = useState("5\" × 3\"");
  const [quickQty, setQuickQty] = useState(1);
  const [quickRate, setQuickRate] = useState(8203);

  const [copied, setCopied] = useState(false);

  const grandTotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const pages = useMemo(() => paginateQuotationPages(items), [items]);

  const handleAddQuickRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickDesc.trim() || quickRate <= 0) return;
    onAddItem({
      description: quickDesc.trim(),
      sizeLine: quickSize.trim() || "Custom Size",
      sectionLabel: quickSection.trim() || "5\" × 3\"",
      qty: Math.max(1, quickQty),
      unitPrice: quickRate,
    });
    setShowQuickRow(false);
  };

  const buildQuotationText = () => {
    const lines: string[] = [
      SHOP_INFO.name,
      `GSTIN: ${SHOP_INFO.gstin}`,
      SHOP_INFO.address,
      quotationNo ? `Quotation No.: ${quotationNo}` : "",
      quotationDate ? `Date: ${quotationDate}` : "",
      customerName ? `Customer: ${customerName}` : "",
      customerPhone ? `Phone: ${customerPhone}` : "",
      customerAddress ? `Address: ${customerAddress}` : "",
      "--------------------------------",
      ...items.map(
        (item, idx) =>
          `${idx + 1}. ${item.description} | ${item.sizeLine} | Wood section: ${item.sectionLabel} | Qty: ${item.qty} | Rate: ₹${formatINR(
            item.unitPrice
          )} | Amount: ₹${formatINR(item.unitPrice * item.qty)}`
      ),
      "--------------------------------",
      `Grand Total*: ₹ ${formatINR(grandTotal)}`,
      "",
      "Bank Details:",
      `Account Number - ${SHOP_INFO.bankDetails.accountNumber}`,
      `IFSC Code: ${SHOP_INFO.bankDetails.ifscCode}`,
      `Name: ${SHOP_INFO.bankDetails.accountName}`,
      `Add: ${SHOP_INFO.bankDetails.branchAddress}`,
    ].filter(Boolean);
    return lines.join("\n");
  };

  const handleCopyQuotation = async () => {
    try {
      await navigator.clipboard.writeText(buildQuotationText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleWhatsAppShare = () => {
    if (items.length === 0) return;
    const text = encodeURIComponent(buildQuotationText());
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div id="quotation-sheet">
      {/* Toolbar */}
      <div className="no-print mb-4 flex flex-col gap-3 rounded-2xl border border-[#e3d5c3] bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f3eadc] text-[#4a2c18]">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#4a2c18]">
              Quotation ({items.length} {items.length === 1 ? "Item" : "Items"})
            </h2>
            <p className="text-xs text-[#655344]">
              Grand Total: <strong className="text-[#4a2c18]">₹{formatINR(grandTotal)}</strong>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Link
            href="/draw"
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#a64b1e] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#883b15]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Draw Frame
          </Link>
          <button
            type="button"
            onClick={() => setShowQuickRow((v) => !v)}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#e3d5c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a2c18] hover:bg-[#f3eadc]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Row
          </button>
          <button
            type="button"
            onClick={() => setShowPrintView((v) => !v)}
            disabled={items.length === 0}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#d7b590] bg-[#fff7ed] px-3 py-1.5 text-xs font-bold text-[#a64b1e] hover:bg-[#fdebd6] disabled:opacity-45"
          >
            {showPrintView ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPrintView ? "Hide Print View" : "Show Print View"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={items.length === 0}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-45"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            disabled={items.length === 0}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#256d3b] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1e5a30] disabled:opacity-45"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </button>
          <button
            type="button"
            onClick={handleCopyQuotation}
            disabled={items.length === 0}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#e3d5c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a2c18] hover:bg-[#f3eadc] disabled:opacity-45"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      {/* Customer Details Card (shown cleanly on mobile without A4 sheet clutter) */}
      <div className="no-print mb-4 rounded-2xl border border-[#e3d5c3] bg-white p-4 shadow-sm">
        <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#4a2c18]">
          Customer &amp; Quotation Info
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            placeholder="Quotation No."
            value={quotationNo}
            onChange={(e) => setQuotationNo(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#d7c5ae] px-3 py-1.5 text-base sm:text-xs"
          />
          <input
            type="text"
            placeholder="Date (DD/MM/YYYY)"
            value={quotationDate}
            onChange={(e) => setQuotationDate(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#d7c5ae] px-3 py-1.5 text-base sm:text-xs"
          />
          <input
            type="text"
            placeholder="Customer Name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#d7c5ae] px-3 py-1.5 text-base sm:text-xs"
          />
          <input
            type="tel"
            inputMode="tel"
            placeholder="Customer Phone"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#d7c5ae] px-3 py-1.5 text-base sm:text-xs"
          />
          <input
            type="text"
            placeholder="Address"
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            className="min-h-[40px] rounded-lg border border-[#d7c5ae] px-3 py-1.5 text-base sm:text-xs"
          />
        </div>
      </div>

      {/* Quick Row Adder */}
      {showQuickRow && (
        <form
          onSubmit={handleAddQuickRow}
          className="no-print mb-4 grid grid-cols-1 gap-2.5 rounded-xl border border-[#decbb3] bg-white p-4 shadow-sm sm:grid-cols-6"
        >
          <input
            type="text"
            required
            placeholder="Description (e.g. Wooden Door)"
            value={quickDesc}
            onChange={(e) => setQuickDesc(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#d7c5ae] px-3 py-2 text-base sm:col-span-2 sm:text-xs"
          />
          <input
            type="text"
            placeholder="Size (e.g. 7'-0&quot; × 3'-6&quot;)"
            value={quickSize}
            onChange={(e) => setQuickSize(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#d7c5ae] px-3 py-2 text-base sm:text-xs"
          />
          <input
            type="text"
            placeholder="Wood section (e.g. 5&quot; × 3&quot;)"
            value={quickSection}
            onChange={(e) => setQuickSection(e.target.value)}
            className="min-h-[42px] rounded-lg border border-[#d7c5ae] px-3 py-2 text-base sm:text-xs"
          />
          <input
            type="number"
            inputMode="numeric"
            min={1}
            placeholder="Qty"
            value={quickQty}
            onChange={(e) => setQuickQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="min-h-[42px] rounded-lg border border-[#d7c5ae] px-3 py-2 text-base sm:text-xs"
          />
          <div className="flex gap-1.5">
            <input
              type="number"
              inputMode="decimal"
              min={1}
              required
              placeholder="Rate ₹"
              value={quickRate || ""}
              onChange={(e) => setQuickRate(parseFloat(e.target.value) || 0)}
              className="min-h-[42px] w-full rounded-lg border border-[#d7c5ae] px-3 py-2 text-base sm:text-xs"
            />
            <button
              type="submit"
              className="min-h-[42px] cursor-pointer rounded-lg bg-[#a64b1e] px-4 py-2 text-xs font-bold text-white hover:bg-[#883b15]"
            >
              Add
            </button>
          </div>
        </form>
      )}

      {/* Items in Quotation List with Edit & Delete */}
      <div className="no-print mb-6 rounded-2xl border border-[#e3d5c3] bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#4a2c18]">
            <ListChecks className="h-4 w-4 text-[#a64b1e]" />
            Items in Quotation ({items.length})
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="cursor-pointer text-xs font-bold text-red-700 hover:underline"
            >
              Clear All
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-xs text-[#655344]">
              No items in quotation yet. Draw a frame or add a row.
            </p>
            <Link
              href="/draw"
              className="mt-3 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#a64b1e] px-4 py-2 text-xs font-bold text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
              Draw Your Frame
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#efe4d4]">
            <div className="grid grid-cols-[1fr_40px_64px_66px_30px] items-center gap-1.5 pb-1.5 text-[10px] font-bold uppercase tracking-wide text-[#655344] sm:grid-cols-[1fr_56px_96px_96px_36px] sm:gap-2.5 sm:text-xs">
              <span>Item</span>
              <span className="text-center">Qty</span>
              <span className="text-right">Rate</span>
              <span className="text-right">Amount</span>
              <span></span>
            </div>

            {items.map((item, idx) => (
              <div
                key={`added-${item.id}`}
                className="grid grid-cols-[1fr_40px_64px_66px_30px] items-center gap-1.5 py-2 text-xs sm:grid-cols-[1fr_56px_96px_96px_36px] sm:gap-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1 truncate font-bold text-[#241911]">
                    <span className="truncate">
                      {idx + 1}. {item.description}
                    </span>
                    {item.isLive && (
                      <span className="shrink-0 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                        LIVE
                      </span>
                    )}
                  </div>
                  <div className="truncate text-[10px] text-[#655344] sm:text-[11px]">
                    {item.sizeLine} • {item.sectionLabel}
                  </div>
                </div>

                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  aria-label={`Qty for ${item.description}`}
                  value={item.qty}
                  onChange={(e) =>
                    onUpdateItem(item.id, {
                      qty: Math.max(1, parseInt(e.target.value, 10) || 1),
                    })
                  }
                  className="min-h-[34px] w-full rounded-md border border-[#d7c5ae] bg-[#fcfaf7] px-1 py-1 text-center text-xs font-bold text-[#241911] focus:border-[#a64b1e] focus:bg-white focus:outline-none"
                />

                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  aria-label={`Rate for ${item.description}`}
                  value={item.unitPrice}
                  onChange={(e) =>
                    onUpdateItem(item.id, {
                      unitPrice: Math.max(0, parseFloat(e.target.value) || 0),
                    })
                  }
                  className="min-h-[34px] w-full rounded-md border border-[#d7c5ae] bg-[#fcfaf7] px-1.5 py-1 text-right text-xs font-bold text-[#241911] focus:border-[#a64b1e] focus:bg-white focus:outline-none"
                />

                <div className="truncate text-right text-[11px] font-extrabold text-[#4a2c18] sm:text-xs">
                  ₹{formatINR(item.unitPrice * item.qty)}
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(item.id)}
                  aria-label={`Delete ${item.description}`}
                  className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50 active:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* White A4 Print View: hidden on screen initially, always visible when printing */}
      <div className={`${showPrintView ? "block" : "hidden print:block"} space-y-6 print:space-y-0`}>
        {pages.map((page) => (
          <div key={`a4-page-${page.pageNumber}`} className="flex flex-col items-center">
            <div className="no-print mb-1.5 flex w-full max-w-[210mm] items-center justify-between px-1 text-xs font-semibold text-[#655344]">
              <span>
                Page {page.pageNumber} of {pages.length} (A4 White Sheet)
              </span>
              {page.pageNumber > 1 && <span>Continued from Page {page.pageNumber - 1}</span>}
            </div>

            <div
              className="a4-page mx-auto border border-neutral-300 bg-white text-black shadow-lg"
              style={{ fontFamily: "Georgia, 'Times New Roman', Times, serif" }}
            >
              {page.showHeaderAndBilling ? (
                <>
                  <div className="text-center">
                    <h3 className="text-lg font-bold tracking-wide text-black sm:text-2xl">
                      {SHOP_INFO.name}
                    </h3>
                    <div className="mt-0.5 text-[11px] font-bold text-black sm:text-xs">
                      GSTIN: {SHOP_INFO.gstin}
                    </div>
                    <div className="mt-0.5 text-[11px] text-neutral-800 sm:text-xs">
                      {SHOP_INFO.address}
                    </div>
                  </div>

                  <hr className="my-3 border-t border-black" />

                  <div className="flex justify-end text-xs">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-end gap-2">
                        <span className="font-bold">Quotation No.:</span>
                        <span className="inline-block min-w-[7rem] border-b border-black px-1">
                          {quotationNo}
                        </span>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <span className="font-bold">Date:</span>
                        <span className="inline-block min-w-[7rem] border-b border-black px-1">
                          {quotationDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 space-y-2 text-xs">
                    <div className="text-sm font-bold underline underline-offset-2">
                      Quotation Details
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="shrink-0 font-bold">Customer Name:</span>
                      <span className="min-w-0 flex-1 max-w-[380px] border-b border-black px-1">
                        {customerName || "\u00A0"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="shrink-0 font-bold">Customer Phone No.:</span>
                      <span className="min-w-0 flex-1 max-w-[330px] border-b border-black px-1">
                        {customerPhone || "\u00A0"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="shrink-0 font-bold">Address:</span>
                      <span className="min-w-0 flex-1 max-w-[430px] border-b border-black px-1">
                        {customerAddress || "\u00A0"}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="mb-4 flex items-center justify-between border-b border-black pb-2 text-xs">
                  <div>
                    <strong className="text-sm">{SHOP_INFO.name}</strong>
                    <span className="ml-2 text-neutral-700">
                      {quotationNo ? `(Quotation No.: ${quotationNo})` : ""}
                    </span>
                  </div>
                  <div className="font-bold">
                    Page {page.pageNumber} of {pages.length}
                  </div>
                </div>
              )}

              {(page.tableRows.length > 0 || (page.pageNumber === 1 && items.length === 0)) && (
                <div className="mt-4">
                  <table className="w-full table-fixed border-collapse border border-neutral-500 bg-white text-[10px] leading-snug sm:text-xs">
                    <thead>
                      <tr className="bg-[#f2f2f2] text-center font-bold text-black">
                        <th className="w-[9%] border border-neutral-500 px-1 py-1.5 sm:px-2 sm:py-2">
                          S.No.
                        </th>
                        <th className="w-[21%] border border-neutral-500 px-1.5 py-1.5 sm:px-3 sm:py-2">
                          Description
                        </th>
                        <th className="w-[30%] border border-neutral-500 px-1.5 py-1.5 sm:px-3 sm:py-2">
                          Size / Specification
                        </th>
                        <th className="w-[9%] border border-neutral-500 px-1 py-1.5 sm:px-2 sm:py-2">
                          Qty.
                        </th>
                        <th className="w-[15%] border border-neutral-500 px-1 py-1.5 sm:px-2.5 sm:py-2">
                          Rate (₹)
                        </th>
                        <th className="w-[16%] border border-neutral-500 px-1 py-1.5 sm:px-2.5 sm:py-2">
                          Amount (₹)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {page.tableRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="border border-neutral-500 px-3 py-6 text-center text-neutral-500"
                          >
                            No items in quotation yet.
                          </td>
                        </tr>
                      ) : (
                        page.tableRows.map(({ item, serialNo }) => (
                          <tr key={item.id} className="bg-white">
                            <td className="border border-neutral-500 px-1 py-2 text-center align-middle sm:px-2 sm:py-2.5">
                              {serialNo}
                            </td>
                            <td className="break-words border border-neutral-500 px-1.5 py-2 align-middle sm:px-3 sm:py-2.5">
                              {item.description}
                            </td>
                            <td className="break-words border border-neutral-500 px-1.5 py-2 align-middle sm:px-3 sm:py-2.5">
                              <div>{item.sizeLine}</div>
                              <div className="mt-0.5 text-neutral-900">
                                Wood section: {item.sectionLabel}
                              </div>
                            </td>
                            <td className="border border-neutral-500 px-1 py-2 text-center align-middle sm:px-2 sm:py-2.5">
                              {item.qty}
                            </td>
                            <td className="break-words border border-neutral-500 px-1 py-2 text-right align-middle sm:px-2.5 sm:py-2.5">
                              {formatINR(item.unitPrice)}
                            </td>
                            <td className="break-words border border-neutral-500 px-1 py-2 text-right align-middle font-medium sm:px-2.5 sm:py-2.5">
                              {formatINR(item.unitPrice * item.qty)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {page.showGrandTotal && (
                <div className="mt-4 text-right text-xs font-bold text-black sm:mt-5 sm:text-sm">
                  Grand Total*: ₹ {formatINR(grandTotal)}
                </div>
              )}

              {page.showLayoutHeading && page.layoutItems.length > 0 && (
                <div className="mt-4">
                  <div className="border-b border-black pb-1 text-xs font-bold uppercase tracking-wide text-black">
                    DOOR SIZE / LAYOUT{page.pageNumber > 1 ? " (CONTINUED)" : ""}
                  </div>

                  <div
                    className={`mt-4 grid gap-6 ${
                      page.layoutItems.length > 1
                        ? "grid-cols-1 sm:grid-cols-2 print:grid-cols-2"
                        : "grid-cols-1 justify-items-start"
                    }`}
                  >
                    {page.layoutItems.map((item) => (
                      <FrameElevationSvg
                        key={`layout-${page.pageNumber}-${item.id}`}
                        title={item.description}
                        sizeSummary={item.sizeLine}
                        sectionLabel={item.sectionLabel}
                        qty={item.qty}
                        widthLabel={item.widthLabel}
                        heightLabel={item.heightLabel}
                        bars={item.bars}
                      />
                    ))}
                  </div>
                </div>
              )}

              {page.showBankDetails && (
                <div className="mt-8 text-black sm:mt-10">
                  <div className="text-base font-normal sm:text-lg">Bank Details:</div>
                  <div className="mt-2 space-y-0.5 text-[11px] font-bold leading-relaxed sm:text-xs">
                    <div>Account Number - {SHOP_INFO.bankDetails.accountNumber}</div>
                    <div>IFSC Code: {SHOP_INFO.bankDetails.ifscCode}</div>
                    <div>Name: {SHOP_INFO.bankDetails.accountName}</div>
                    <div>Add: {SHOP_INFO.bankDetails.branchAddress}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
