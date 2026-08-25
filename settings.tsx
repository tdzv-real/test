import { createContext, useContext, useState, type ReactNode } from "react";

export type OsSettings = {
  levels: number;
  lineWidth: number;
  speed: number;
  scale: number;
  mouseStrength: number;
  jelly: number;
  taskbarBlur: number;
  taskbarOpacity: number;
  osName: string;
  hue: number;
};

export const defaultSettings: OsSettings = {
  levels: 14,
  lineWidth: 1.4,
  speed: 1,
  scale: 1,
  mouseStrength: 1,
  jelly: 1,
  taskbarBlur: 18,
  taskbarOpacity: 0.28,
  osName: "contour os",
  hue: 0,
};

type Ctx = {
  settings: OsSettings;
  set: <K extends keyof OsSettings>(k: K, v: OsSettings[K]) => void;
  reset: () => void;
};

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<OsSettings>(defaultSettings);
  const set: Ctx["set"] = (k, v) => setSettings((s) => ({ ...s, [k]: v }));
  return (
    <SettingsContext.Provider value={{ settings, set, reset: () => setSettings(defaultSettings) }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
