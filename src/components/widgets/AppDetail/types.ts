export type StoreKind = "google_play" | "rustore" | "apkpure";

export const STORE_LABELS: Record<StoreKind, string> = {
  google_play: "Google Play",
  rustore: "RuStore",
  apkpure: "APKPure",
};

export type StoreMeta = {
  kind: StoreKind;
  label: string; // "Google Play"
  app: import("@/lib/api/apps").App;
};
