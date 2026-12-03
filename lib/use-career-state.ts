"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_STATE, STORAGE_KEY, loadState } from "./storage";
import { CareerOSState } from "./types";

const emptySubscribe = () => () => {};

export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

let cachedRaw: string | null | undefined = undefined;
let cachedSnapshot: CareerOSState = DEFAULT_STATE;

function subscribeCareerStore(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => {
    cachedRaw = undefined;
    callback();
  };
  window.addEventListener("careerpilot-state-change", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("careerpilot-state-change", handler);
    window.removeEventListener("storage", handler);
  };
}

function getClientSnapshot(): CareerOSState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw && cachedRaw !== undefined) {
    return cachedSnapshot;
  }
  cachedRaw = raw;
  cachedSnapshot = loadState();
  return cachedSnapshot;
}

function getServerSnapshot(): CareerOSState {
  return DEFAULT_STATE;
}

export function useCareerState(): {
  state: CareerOSState;
  mounted: boolean;
} {
  const mounted = useIsMounted();
  const state = useSyncExternalStore(
    subscribeCareerStore,
    getClientSnapshot,
    getServerSnapshot
  );
  return { state: mounted ? state : DEFAULT_STATE, mounted };
}
