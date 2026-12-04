"use client";

import { QuotationBuilder } from "@/components/QuotationBuilder";
import { useQuotation } from "@/context/QuotationContext";

export default function QuotationPage() {
  const {
    combinedItems,
    addQuotationItem,
    removeQuotationItem,
    clearQuotation,
    updateQuotationItem,
  } = useQuotation();

  return (
    <div className="mx-auto w-[min(1000px,94%)] py-4 sm:py-6 print:w-full print:py-0">
      <QuotationBuilder
        items={combinedItems}
        onAddItem={addQuotationItem}
        onRemoveItem={removeQuotationItem}
        onClear={clearQuotation}
        onUpdateItem={updateQuotationItem}
      />
    </div>
  );
}
