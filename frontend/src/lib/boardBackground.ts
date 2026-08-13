export const BOARD_BACKGROUNDS: Record<string, string> = {
  "gradient-violet": "linear-gradient(135deg, #8B78FD 0%, #5A3FE0 100%)",
  "gradient-sky": "linear-gradient(135deg, #64C1FF 0%, #2E7FD6 100%)",
  "gradient-emerald": "linear-gradient(135deg, #34D8A1 0%, #0F9D6D 100%)",
  "gradient-amber": "linear-gradient(135deg, #FBC65D 0%, #DB8A0A 100%)",
  "gradient-rose": "linear-gradient(135deg, #FB8FA6 0%, #D92E42 100%)",
  "gradient-slate": "linear-gradient(135deg, #8B93A7 0%, #52535F 100%)",
};

export const BOARD_BACKGROUND_OPTIONS = Object.keys(BOARD_BACKGROUNDS);

export function boardBackgroundStyle(key: string): string {
  return BOARD_BACKGROUNDS[key] ?? BOARD_BACKGROUNDS["gradient-violet"]!;
}
