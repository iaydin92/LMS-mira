export type UiState = "default" | "loading" | "empty" | "error" | "403" | "404";

const allowedStates = new Set<UiState>([
  "default",
  "loading",
  "empty",
  "error",
  "403",
  "404",
]);

export function parseUiState(input?: string | string[]): UiState {
  if (!input) return "default";
  const raw = Array.isArray(input) ? input[0] : input;
  if (!raw) return "default";
  return allowedStates.has(raw as UiState) ? (raw as UiState) : "default";
}
