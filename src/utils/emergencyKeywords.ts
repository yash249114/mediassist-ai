export const EMERGENCY_KEYWORDS = [
  "chest pain",
  "difficulty breathing",
  "shortness of breath",
  "can't breathe",
  "stroke",
  "unconscious",
  "passed out",
  "seizure",
  "severe bleeding",
  "heavy bleeding",
  "suicide",
  "overdose",
  "anaphylaxis",
  "heart attack",
];

export function detectEmergency(text: string): string[] {
  const lower = text.toLowerCase();
  return EMERGENCY_KEYWORDS.filter((kw) => lower.includes(kw));
}
