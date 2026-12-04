"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { SHOP_INFO } from "@/data/shop";
import type { LiveFrameData } from "@/components/ManualFrameDrawer";
import type { QuotationItem } from "@/components/QuotationBuilder";

export type DrawTab = "draw" | "single";

interface PresetSection {
  widthIn: number;
  breadthIn: number;
  nonce: number;
}

interface QuotationContextValue {
  rate: number;
  setRate: (rate: number) => void;
  activeDrawTab: DrawTab;
  setActiveDrawTab: (tab: DrawTab) => void;
  presetSection: PresetSection | null;
  selectWoodPreset: (tab: DrawTab, widthIn: number, breadthIn: number) => void;
  savedItems: QuotationItem[];
  combinedItems: QuotationItem[];
  setLiveFrameData: (data: LiveFrameData, userInteracted: boolean) => void;
  saveCurrentFrame: (data: LiveFrameData) => void;
  addQuotationItem: (item: Omit<QuotationItem, "id">) => void;
  removeQuotationItem: (id: string) => void;
  updateQuotationItem: (id: string, patch: Partial<QuotationItem>) => void;
  clearQuotation: () => void;
}

const QuotationContext = createContext<QuotationContextValue | null>(null);

export function QuotationProvider({ children }: { children: React.ReactNode }) {
  const [rate, setRate] = useState<number>(SHOP_INFO.ratePerUnit);
  const [activeDrawTab, setActiveDrawTab] = useState<DrawTab>("draw");
  const [presetSection, setPresetSection] = useState<PresetSection | null>(null);

  const [savedItems, setSavedItems] = useState<QuotationItem[]>([]);
  const [liveFrame, setLiveFrame] = useState<LiveFrameData | null>(null);
  const [showLiveInQuotation, setShowLiveInQuotation] = useState(false);

  const selectWoodPreset = useCallback((tab: DrawTab, widthIn: number, breadthIn: number) => {
    setActiveDrawTab(tab);
    setPresetSection({ widthIn, breadthIn, nonce: Date.now() });
  }, []);

  const setLiveFrameData = useCallback((data: LiveFrameData, userInteracted: boolean) => {
    setLiveFrame(data);
    if (userInteracted) {
      setShowLiveInQuotation(true);
    }
  }, []);

  const combinedItems = useMemo(() => {
    const list: QuotationItem[] = [...savedItems];
    if (showLiveInQuotation && liveFrame && liveFrame.hasValidLength) {
      list.push({
        id: "live-current-frame",
        description: liveFrame.title,
        sizeLine: liveFrame.sizeSummary,
        sectionLabel: liveFrame.sectionLabel,
        qty: liveFrame.qty,
        unitPrice: liveFrame.unitPrice,
        bars: liveFrame.bars,
        isLive: true,
      });
    }
    return list;
  }, [savedItems, showLiveInQuotation, liveFrame]);

  const saveCurrentFrame = useCallback((data: LiveFrameData) => {
    if (!data.hasValidLength) return;
    setSavedItems((prev) => [
      ...prev,
      {
        id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        description: data.title,
        sizeLine: data.sizeSummary,
        sectionLabel: data.sectionLabel,
        qty: data.qty,
        unitPrice: data.unitPrice,
        bars: data.bars,
      },
    ]);
    setShowLiveInQuotation(false);
  }, []);

  const addQuotationItem = useCallback((item: Omit<QuotationItem, "id">) => {
    setSavedItems((prev) => [
      ...prev,
      { ...item, id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
    ]);
  }, []);

  const removeQuotationItem = useCallback((id: string) => {
    if (id === "live-current-frame") {
      setShowLiveInQuotation(false);
      return;
    }
    setSavedItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const updateQuotationItem = useCallback(
    (id: string, patch: Partial<QuotationItem>) => {
      if (id === "live-current-frame") {
        if (liveFrame) {
          setSavedItems((prev) => [
            ...prev,
            {
              id: `saved-${Date.now()}`,
              description: patch.description ?? liveFrame.title,
              sizeLine: patch.sizeLine ?? liveFrame.sizeSummary,
              sectionLabel: patch.sectionLabel ?? liveFrame.sectionLabel,
              qty: patch.qty ?? liveFrame.qty,
              unitPrice: patch.unitPrice ?? liveFrame.unitPrice,
              bars: liveFrame.bars,
            },
          ]);
          setShowLiveInQuotation(false);
        }
        return;
      }
      setSavedItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    },
    [liveFrame]
  );

  const clearQuotation = useCallback(() => {
    setSavedItems([]);
    setShowLiveInQuotation(false);
  }, []);

  const value = useMemo(
    () => ({
      rate,
      setRate,
      activeDrawTab,
      setActiveDrawTab,
      presetSection,
      selectWoodPreset,
      savedItems,
      combinedItems,
      setLiveFrameData,
      saveCurrentFrame,
      addQuotationItem,
      removeQuotationItem,
      updateQuotationItem,
      clearQuotation,
    }),
    [
      rate,
      activeDrawTab,
      presetSection,
      selectWoodPreset,
      savedItems,
      combinedItems,
      setLiveFrameData,
      saveCurrentFrame,
      addQuotationItem,
      removeQuotationItem,
      updateQuotationItem,
      clearQuotation,
    ]
  );

  return <QuotationContext.Provider value={value}>{children}</QuotationContext.Provider>;
}

export function useQuotation() {
  const ctx = useContext(QuotationContext);
  if (!ctx) {
    throw new Error("useQuotation must be used inside QuotationProvider");
  }
  return ctx;
}
