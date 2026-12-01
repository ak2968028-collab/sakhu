"use client";

import { useMemo, useState } from "react";
import { Check, Copy, FileSpreadsheet, ListChecks, Plus, Printer, Sparkles, Trash2 } from "lucide-react";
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
}

export function createSampleQuotationItems(): QuotationItem[] {
  return [
    {
      id: "pdf-sample-1",
      description: "Wooden Door",
      sizeLine: "6'-0\" × 9'-0\"",
      sectionLabel: "9\" × 6\"",
      qty: 5,
      unitPrice: 45000,
      widthLabel: "6'-0\" WIDTH",
      heightLabel: "9'-0\" HEIGHT",
    },
  ];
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

/**
 * Splits quotation content across A4 pages so overflowing table rows,
 * elevation diagrams, or bank details flow cleanly onto Page 2, Page 3, etc.
 */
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

  // 1. Place table rows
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

  // 2. Place Grand Total
  if (used + GRAND_TOTAL_H > PAGE_HEIGHT) {
    pages.push(current);
    current = createPage(false);
    used = CONT_HEADER_H;
  }
  current.showGrandTotal = true;
  used += GRAND_TOTAL_H;

  // 3. Place DOOR SIZE / LAYOUT diagrams (2 per row)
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

  // 4. Place Bank Details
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
  onLoadSample,
  onUpdateItem,
}: {
  items: QuotationItem[];
  onAddItem: (item: Omit<QuotationItem, "id">) => void;
  onRemoveItem: (id: string) => void;
  onClear: () => void;
  onLoadSample: () => void;
  onUpdateItem: (id: string, patch: Partial<QuotationItem>) => void;
}) {
  const [billNo, setBillNo] = useState("");
  const [billDate, setBillDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  // Quick manual row form
  const [showQuickRow, setShowQuickRow] = useState(false);
  const [quickDesc, setQuickDesc] = useState("Wooden Door");
  const [quickSize, setQuickSize] = useState("6'-0\" × 9'-0\"");
  const [quickSection, setQuickSection] = useState("9\" × 6\"");
  const [quickQty, setQuickQty] = useState(1);
  const [quickRate, setQuickRate] = useState(45000);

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

  const handleCopyQuotation = async () => {
    const lines: string[] = [
      SHOP_INFO.name,
      `GSTIN: ${SHOP_INFO.gstin}`,
      SHOP_INFO.address,
      billNo ? `Bill No.: ${billNo}` : "",
      billDate ? `Date: ${billDate}` : "",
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

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div id="quotation-sheet" className="mt-8">
      {/* Toolbar (hidden when printing) */}
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3d5c3] bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#f3eadc] text-[#4a2c18]">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#4a2c18]">
              Quotation / Bill Preview ({pages.length} A4 {pages.length === 1 ? "Page" : "Pages"})
            </h3>
            <p className="text-xs text-[#655344]">
              Automatically expands to Page 2, Page 3... when items exceed A4 height. White background on preview &amp; print.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#d7b590] bg-[#fff7ed] px-3 py-1.5 text-xs font-bold text-[#a64b1e] hover:bg-[#fdebd6]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load PDF Example
          </button>
          <button
            type="button"
            onClick={() => setShowQuickRow((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e3d5c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a2c18] hover:bg-[#f3eadc]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Row
          </button>
          <button
            type="button"
            onClick={handleCopyQuotation}
            disabled={items.length === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e3d5c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a2c18] hover:bg-[#f3eadc] disabled:opacity-45"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied!" : "Copy Quote"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={items.length === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-45"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={items.length === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#e3d5c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#655344] hover:bg-[#f3eadc] disabled:opacity-45"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Quick Row Adder (hidden when printing) */}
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
            className="rounded-lg border border-[#d7c5ae] px-2.5 py-2 text-xs sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Size (e.g. 6'-0&quot; × 9'-0&quot;)"
            value={quickSize}
            onChange={(e) => setQuickSize(e.target.value)}
            className="rounded-lg border border-[#d7c5ae] px-2.5 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Wood section (e.g. 9&quot; × 6&quot;)"
            value={quickSection}
            onChange={(e) => setQuickSection(e.target.value)}
            className="rounded-lg border border-[#d7c5ae] px-2.5 py-2 text-xs"
          />
          <input
            type="number"
            min={1}
            placeholder="Qty"
            value={quickQty}
            onChange={(e) => setQuickQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="rounded-lg border border-[#d7c5ae] px-2.5 py-2 text-xs"
          />
          <div className="flex gap-1.5">
            <input
              type="number"
              min={1}
              required
              placeholder="Rate ₹"
              value={quickRate || ""}
              onChange={(e) => setQuickRate(parseFloat(e.target.value) || 0)}
              className="w-full rounded-lg border border-[#d7c5ae] px-2.5 py-2 text-xs"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#a64b1e] px-3 py-2 text-xs font-bold text-white hover:bg-[#883b15]"
            >
              Add
            </button>
          </div>
        </form>
      )}

      {/* Added Items List with Delete Option (hidden when printing so A4 bill stays clean) */}
      <div className="no-print mb-6 rounded-2xl border border-[#e3d5c3] bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#4a2c18]">
            <ListChecks className="h-4 w-4 text-[#a64b1e]" />
            Added Items List ({items.length})
          </div>
          <div className="text-xs font-bold text-[#4a2c18]">
            Total: ₹{formatINR(grandTotal)}
          </div>
        </div>

        {items.length === 0 ? (
          <p className="py-3 text-center text-xs text-[#655344]">
            No items added yet. Draw a frame above and click &quot;Add to List&quot;, or click &quot;Add Row&quot;.
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div
                key={`added-${item.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3d5c3] bg-[#fcfaf7] px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-[200px] flex-1">
                  <div className="font-bold text-[#241911]">
                    {idx + 1}. {item.description}
                  </div>
                  <div className="text-[#655344]">
                    Size: {item.sizeLine} | Wood section: {item.sectionLabel}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex items-center gap-1.5 font-semibold text-[#655344]">
                    <span>Qty:</span>
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) =>
                        onUpdateItem(item.id, {
                          qty: Math.max(1, parseInt(e.target.value, 10) || 1),
                        })
                      }
                      className="w-14 rounded-md border border-[#d7c5ae] bg-white px-2 py-1 text-center font-bold text-[#241911]"
                    />
                  </label>

                  <label className="flex items-center gap-1.5 font-semibold text-[#655344]">
                    <span>Rate:</span>
                    <input
                      type="number"
                      min={0}
                      value={item.unitPrice}
                      onChange={(e) =>
                        onUpdateItem(item.id, {
                          unitPrice: Math.max(0, parseFloat(e.target.value) || 0),
                        })
                      }
                      className="w-24 rounded-md border border-[#d7c5ae] bg-white px-2 py-1 text-right font-bold text-[#241911]"
                    />
                  </label>

                  <div className="min-w-[95px] text-right font-extrabold text-[#4a2c18]">
                    ₹{formatINR(item.unitPrice * item.qty)}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 font-bold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Multi-Page White A4 Sheets */}
      <div className="space-y-6 print:space-y-0">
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
              {/* Page 1 Full Header & Billing Details OR Continuation Header */}
              {page.showHeaderAndBilling ? (
                <>
                  <div className="text-center">
                    <h3 className="text-xl font-bold tracking-wide text-black sm:text-2xl">
                      {SHOP_INFO.name}
                    </h3>
                    <div className="mt-0.5 text-xs font-bold text-black">
                      GSTIN: {SHOP_INFO.gstin}
                    </div>
                    <div className="mt-0.5 text-xs text-neutral-800">{SHOP_INFO.address}</div>
                  </div>

                  <hr className="my-3.5 border-t border-black" />

                  <div className="flex justify-end text-xs">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-end gap-2">
                        <span className="font-bold">Bill No.:</span>
                        <input
                          type="text"
                          value={billNo}
                          onChange={(e) => setBillNo(e.target.value)}
                          aria-label="Bill No."
                          className="w-32 border-b border-black bg-transparent px-1 text-xs focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <span className="font-bold">Date:</span>
                        <input
                          type="text"
                          placeholder="DD/MM/YYYY"
                          value={billDate}
                          onChange={(e) => setBillDate(e.target.value)}
                          aria-label="Date"
                          className="w-32 border-b border-black bg-transparent px-1 text-xs placeholder:text-neutral-300 focus:outline-none print:placeholder:text-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-1 space-y-2.5 text-xs">
                    <div className="text-sm font-bold underline underline-offset-2">
                      Billing Details
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="shrink-0 font-bold">Customer Name:</span>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        aria-label="Customer Name"
                        className="w-full max-w-[380px] border-b border-black bg-transparent px-1 text-xs focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="shrink-0 font-bold">Customer Phone No.:</span>
                      <input
                        type="text"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        aria-label="Customer Phone No."
                        className="w-full max-w-[330px] border-b border-black bg-transparent px-1 text-xs focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="shrink-0 font-bold">Address:</span>
                      <input
                        type="text"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        aria-label="Customer Address"
                        className="w-full max-w-[430px] border-b border-black bg-transparent px-1 text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="mb-4 flex items-center justify-between border-b border-black pb-2 text-xs">
                  <div>
                    <strong className="text-sm">{SHOP_INFO.name}</strong>
                    <span className="ml-2 text-neutral-700">
                      {billNo ? `(Bill No.: ${billNo})` : ""}
                    </span>
                  </div>
                  <div className="font-bold">
                    Page {page.pageNumber} of {pages.length}
                  </div>
                </div>
              )}

              {/* Table Rows for This Page */}
              {(page.tableRows.length > 0 || (page.pageNumber === 1 && items.length === 0)) && (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full border-collapse border border-neutral-500 bg-white text-xs">
                    <thead>
                      <tr className="bg-[#f2f2f2] text-center font-bold text-black">
                        <th className="w-12 border border-neutral-500 px-2.5 py-2">S.No.</th>
                        <th className="border border-neutral-500 px-3 py-2">Description</th>
                        <th className="border border-neutral-500 px-3 py-2">
                          Size / Specification
                        </th>
                        <th className="w-14 border border-neutral-500 px-2.5 py-2">Qty.</th>
                        <th className="w-28 border border-neutral-500 px-3 py-2">
                          Rate / Door (₹)
                        </th>
                        <th className="w-28 border border-neutral-500 px-3 py-2">Amount (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {page.tableRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="border border-neutral-500 px-3 py-6 text-center text-neutral-500"
                          >
                            No items in bill. Add a frame above or click &quot;Load PDF Example&quot;.
                          </td>
                        </tr>
                      ) : (
                        page.tableRows.map(({ item, serialNo }) => (
                          <tr key={item.id} className="bg-white">
                            <td className="border border-neutral-500 px-2.5 py-2.5 text-center align-middle">
                              {serialNo}
                            </td>
                            <td className="border border-neutral-500 px-3 py-2.5 align-middle">
                              <input
                                type="text"
                                value={item.description}
                                onChange={(e) =>
                                  onUpdateItem(item.id, { description: e.target.value })
                                }
                                className="w-full bg-transparent text-xs text-black focus:outline-none"
                              />
                            </td>
                            <td className="border border-neutral-500 px-3 py-2.5 align-middle">
                              <input
                                type="text"
                                value={item.sizeLine}
                                onChange={(e) =>
                                  onUpdateItem(item.id, { sizeLine: e.target.value })
                                }
                                className="block w-full bg-transparent text-xs text-black focus:outline-none"
                              />
                              <div className="mt-0.5 flex items-center gap-1 text-xs text-neutral-900">
                                <span>Wood section:</span>
                                <input
                                  type="text"
                                  value={item.sectionLabel}
                                  onChange={(e) =>
                                    onUpdateItem(item.id, { sectionLabel: e.target.value })
                                  }
                                  className="w-24 bg-transparent text-xs text-black focus:outline-none"
                                />
                              </div>
                            </td>
                            <td className="border border-neutral-500 px-2 py-2.5 text-center align-middle">
                              <input
                                type="number"
                                min={1}
                                value={item.qty}
                                onChange={(e) =>
                                  onUpdateItem(item.id, {
                                    qty: Math.max(1, parseInt(e.target.value, 10) || 1),
                                  })
                                }
                                className="w-12 bg-transparent text-center text-xs text-black focus:outline-none"
                              />
                            </td>
                            <td className="border border-neutral-500 px-2.5 py-2.5 text-right align-middle">
                              <input
                                type="number"
                                min={0}
                                step="0.01"
                                value={item.unitPrice}
                                onChange={(e) =>
                                  onUpdateItem(item.id, {
                                    unitPrice: Math.max(0, parseFloat(e.target.value) || 0),
                                  })
                                }
                                className="w-full bg-transparent text-right text-xs text-black focus:outline-none"
                              />
                            </td>
                            <td className="border border-neutral-500 px-3 py-2.5 text-right align-middle font-medium">
                              {formatINR(item.unitPrice * item.qty)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Grand Total */}
              {page.showGrandTotal && (
                <div className="mt-5 text-right text-sm font-bold text-black">
                  Grand Total*: ₹ {formatINR(grandTotal)}
                </div>
              )}

              {/* DOOR SIZE / LAYOUT */}
              {page.showLayoutHeading && page.layoutItems.length > 0 && (
                <div className="mt-4">
                  <div className="border-b border-black pb-1 text-xs font-bold uppercase tracking-wide text-black">
                    DOOR SIZE / LAYOUT{page.pageNumber > 1 ? " (CONTINUED)" : ""}
                  </div>

                  <div
                    className={`mt-4 grid gap-6 ${
                      page.layoutItems.length > 1
                        ? "grid-cols-2"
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

              {/* Bank Details */}
              {page.showBankDetails && (
                <div className="mt-10 text-black">
                  <div className="text-lg font-normal">Bank Details:</div>
                  <div className="mt-2 space-y-0.5 text-xs font-bold leading-relaxed">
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
