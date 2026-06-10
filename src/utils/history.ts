export type HistoryType = "symptom" | "report" | "image" | "medicine" | "chat";

export type HistoryEntry = {
  id: string;
  type: HistoryType;
  title: string;
  input: string;
  output: string;
  timestamp: number;
};

const KEY = "mediassist.history";
const MAX = 100;

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveHistory(entry: Omit<HistoryEntry, "id" | "timestamp">) {
  if (typeof window === "undefined") return;
  const all = loadHistory();
  const next: HistoryEntry = {
    ...entry,
    id: Math.random().toString(36).slice(2, 10),
    timestamp: Date.now(),
  };
  const trimmed = [next, ...all].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch {}
  window.dispatchEvent(new Event("mediassist:history"));
}

export function clearHistory() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("mediassist:history"));
}

export function countByType(entries: HistoryEntry[]) {
  return entries.reduce(
    (acc, e) => {
      acc[e.type] = (acc[e.type] ?? 0) + 1;
      return acc;
    },
    {} as Record<HistoryType, number>,
  );
}
