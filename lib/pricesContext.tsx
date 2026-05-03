"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { PriceMap } from "@/lib/disenchant";
import { fetchPrices } from "@/lib/prices";
import {
  clearStoredToken,
  fetchTsmPrices,
  loadStoredToken,
  saveStoredToken,
} from "@/lib/tsm";

export type PriceSource = "classic" | "tsm";

type DashboardState = {
  priceMap: PriceMap;
  lastUpdatedAt: string | null;
  syncedAt: string | null;
  source: PriceSource;
  loading: boolean;
  syncing: boolean;
  error: string | null;
  tsmError: string | null;
  classicCache: PriceMap | null;
};

const emptyPriceMap: PriceMap = new Map();

const initialState: DashboardState = {
  priceMap: emptyPriceMap,
  lastUpdatedAt: null,
  syncedAt: null,
  source: "classic",
  loading: true,
  syncing: false,
  error: null,
  tsmError: null,
  classicCache: null,
};

type PricesContextValue = {
  priceMap: PriceMap;
  lastUpdatedAt: string | null;
  syncedAt: string | null;
  source: PriceSource;
  loading: boolean;
  syncing: boolean;
  error: string | null;
  tsmError: string | null;
  tsmEnabled: boolean;
  revertConfirmOpen: boolean;
  prefillToken: string;
  prefillRemember: boolean;
  onTsmEnabledChange: (next: boolean) => void;
  onSync: (token: string, remember: boolean) => Promise<void>;
  onConfirmRevert: () => void;
  onCancelRevert: () => void;
};

const PricesContext = createContext<PricesContextValue | null>(null);

export const PricesProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<DashboardState>(initialState);
  const [tsmEnabled, setTsmEnabled] = useState<boolean>(false);
  const [revertConfirmOpen, setRevertConfirmOpen] = useState<boolean>(false);
  const [prefillToken, setPrefillToken] = useState<string>("");
  const [prefillRemember, setPrefillRemember] = useState<boolean>(false);
  const sourceRef = useRef<PriceSource>("classic");
  useEffect(() => {
    sourceRef.current = state.source;
  }, [state.source]);

  useEffect(() => {
    const run = async () => {
      try {
        const payload = await fetchPrices();
        setState((prev) => ({
          ...prev,
          priceMap: payload.priceMap,
          lastUpdatedAt: payload.lastUpdatedAt,
          loading: false,
          error: null,
          classicCache: payload.priceMap,
        }));
      } catch {
        setState((prev) => ({ ...prev, loading: false, error: "Could not load price data." }));
      }
    };

    void run();
  }, []);

  const onTsmEnabledChange = useCallback((next: boolean) => {
    if (next) {
      const stored = loadStoredToken();
      setPrefillToken(stored ?? "");
      setPrefillRemember(stored !== null && stored.length > 0);
      setTsmEnabled(true);
      setState((prev) => ({ ...prev, tsmError: null }));
      return;
    }

    if (sourceRef.current === "tsm") {
      setRevertConfirmOpen(true);
      return;
    }

    setTsmEnabled(false);
    setState((prev) => ({ ...prev, tsmError: null }));
  }, []);

  const onSync = useCallback(async (token: string, remember: boolean) => {
    setState((prev) => ({ ...prev, syncing: true, tsmError: null }));
    try {
      const priceMap = await fetchTsmPrices(token);
      if (remember) {
        saveStoredToken(token);
      } else {
        clearStoredToken();
      }
      setState((prev) => ({
        ...prev,
        priceMap,
        source: "tsm",
        syncedAt: new Date().toISOString(),
        syncing: false,
        tsmError: null,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : "TSM sync failed.";
      setState((prev) => ({ ...prev, syncing: false, tsmError: message }));
    }
  }, []);

  const onConfirmRevert = useCallback(() => {
    setState((prev) => ({
      ...prev,
      priceMap: prev.classicCache ?? emptyPriceMap,
      source: "classic",
      syncedAt: null,
      tsmError: null,
    }));
    setTsmEnabled(false);
    setRevertConfirmOpen(false);
  }, []);

  const onCancelRevert = useCallback(() => {
    setRevertConfirmOpen(false);
  }, []);

  const value = useMemo<PricesContextValue>(
    () => ({
      priceMap: state.priceMap,
      lastUpdatedAt: state.lastUpdatedAt,
      syncedAt: state.syncedAt,
      source: state.source,
      loading: state.loading,
      syncing: state.syncing,
      error: state.error,
      tsmError: state.tsmError,
      tsmEnabled,
      revertConfirmOpen,
      prefillToken,
      prefillRemember,
      onTsmEnabledChange,
      onSync,
      onConfirmRevert,
      onCancelRevert,
    }),
    [
      state.priceMap,
      state.lastUpdatedAt,
      state.syncedAt,
      state.source,
      state.loading,
      state.syncing,
      state.error,
      state.tsmError,
      tsmEnabled,
      revertConfirmOpen,
      prefillToken,
      prefillRemember,
      onTsmEnabledChange,
      onSync,
      onConfirmRevert,
      onCancelRevert,
    ],
  );

  return <PricesContext.Provider value={value}>{children}</PricesContext.Provider>;
};

export const usePrices = (): PricesContextValue => {
  const ctx = useContext(PricesContext);
  if (ctx === null) {
    throw new Error("usePrices must be used within PricesProvider");
  }
  return ctx;
};
