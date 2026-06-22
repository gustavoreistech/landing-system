import { sanitizeDiagnosticData } from "@/lib/diagnostic-safety";
import type { DiagnosticData } from "@/types/diagnostic";

const DIAGNOSTIC_STORAGE_KEY = "attribution-loss-platform-diagnostic";

function canUseLocalStorage() {
  return typeof window !== "undefined" && "localStorage" in window;
}

export function saveDiagnosticData(data: DiagnosticData) {
  if (!canUseLocalStorage()) {
    return;
  }

  const safeData = sanitizeDiagnosticData(data);

  if (!safeData) {
    return;
  }

  try {
    window.localStorage.setItem(DIAGNOSTIC_STORAGE_KEY, JSON.stringify(safeData));
  } catch {
    // Storage can fail in private mode or when quota is exceeded.
  }
}

export function getDiagnosticData(): DiagnosticData | null {
  if (!canUseLocalStorage()) {
    return null;
  }

  let rawData: string | null = null;

  try {
    rawData = window.localStorage.getItem(DIAGNOSTIC_STORAGE_KEY);
  } catch {
    return null;
  }

  if (!rawData) {
    return null;
  }

  try {
    const parsedData = JSON.parse(rawData) as unknown;
    const safeData = sanitizeDiagnosticData(parsedData);

    if (!safeData) {
      clearDiagnosticData();
      return null;
    }

    return safeData;
  } catch {
    clearDiagnosticData();
    return null;
  }
}

export function clearDiagnosticData() {
  if (!canUseLocalStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(DIAGNOSTIC_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup errors.
  }
}
