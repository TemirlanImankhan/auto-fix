import type { DiagnosisInput } from "./ml/taxonomy";

export type OfflineDiagnosis = {
  id: string;
  createdAt: string;
  input: DiagnosisInput;
};

export type AutoFixDesktopBridge = {
  isDesktop?: boolean;
  listOfflineDiagnoses: () => Promise<OfflineDiagnosis[]>;
  saveOfflineDiagnosis: (report: OfflineDiagnosis) => Promise<void>;
  removeOfflineDiagnoses: (ids: string[]) => Promise<void>;
};

declare global {
  interface Window {
    autoFixDesktop?: AutoFixDesktopBridge;
  }
}

export function getAutoFixDesktopBridge(): AutoFixDesktopBridge | null {
  return typeof window === "undefined" ? null : (window.autoFixDesktop ?? null);
}
