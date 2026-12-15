import { StoreKind } from "@/lib/api/apps";

export const STORE_LABELS: Record<StoreKind, string> = {
  google_play: "Google Play",
  rustore: "RuStore",
  apkpure: "APKPure",
  appgallery: "AppGallery",
};

export type StoreMeta = {
  kind: StoreKind;
  label: string; // "Google Play"
  app: import("@/lib/api/apps").App;
};
