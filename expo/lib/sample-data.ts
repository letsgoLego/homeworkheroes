import { useSyncExternalStore } from "react";

/**
 * Sample-data mode for store screenshots. A link with `lovable-sample-data=1`
 * turns it on and `lovable-sample-data=0` turns it off. It is held in memory
 * only, so a restart turns it off, and it never writes anything.
 *
 * While it is on, the made-up example family (Alva and Leo, the records the
 * app shows before sign-in) is shown without the "Exempelfamilj" sign-in banner.
 * Capture signed out: the mode does not replace a signed-in family's data.
 */
export const SAMPLE_DATA_PARAM = "lovable-sample-data";

let on = false;
const listeners = new Set<() => void>();

export function isSampleData(): boolean {
  return on;
}

export function setSampleData(next: boolean): void {
  if (on === next) return;
  on = next;
  listeners.forEach((l) => l());
}

/** Applies the link's value: "1" turns the mode on, "0" off, anything else leaves it. */
export function applySampleDataParam(value: string | string[] | undefined): void {
  const v = Array.isArray(value) ? value[0] : value;
  if (v === "1") setSampleData(true);
  else if (v === "0") setSampleData(false);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSampleData(): boolean {
  return useSyncExternalStore(subscribe, isSampleData, () => false);
}
