import { useState } from "react";
import { Globe, SlidersHorizontal, Store } from "lucide-react";
import { ContourField } from "./ContourField";
import { OsWindow } from "./Window";
import { BrowserApp, SettingsApp, StoreApp } from "./apps";
import { SettingsProvider, useSettings } from "./settings";

type AppId = "browser" | "settings" | "store";

const APPS: Array<{
  id: AppId;
  label: string;
  icon: typeof Globe;
  initial: { x: number; y: number; w: number; h: number };
}> = [
  { id: "browser", label: "Browser", icon: Globe, initial: { x: 120, y: 110, w: 520, h: 360 } },
  {
    id: "settings",
    label: "Settings",
    icon: SlidersHorizontal,
    initial: { x: 420, y: 150, w: 420, h: 460 },
  },
  { id: "store", label: "Store", icon: Store, initial: { x: 260, y: 190, w: 560, h: 380 } },
];

function Shell() {
  const { settings } = useSettings();
  const [open, setOpen] = useState<AppId[]>([]);
  const [order, setOrder] = useState<AppId[]>([]);

  const focus = (id: AppId) => setOrder((o) => [...o.filter((x) => x !== id), id]);
  const toggle = (id: AppId) => {
    setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
    focus(id);
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-background">
      <ContourField />

      <h1 className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 text-[11px] font-light lowercase tracking-[0.42em] text-foreground/70">
        {settings.osName}
      </h1>

      {open.map((id) => {
        const app = APPS.find((a) => a.id === id)!;
        return (
          <OsWindow
            key={id}
            title={app.label}
            initial={app.initial}
            z={10 + order.indexOf(id)}
            onFocus={() => focus(id)}
            onClose={() => setOpen((o) => o.filter((x) => x !== id))}
          >
            {id === "browser" ? <BrowserApp /> : id === "settings" ? <SettingsApp /> : <StoreApp />}
          </OsWindow>
        );
      })}

      <nav
        className="absolute bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-border/40 p-1.5"
        style={{
          backdropFilter: `blur(${settings.taskbarBlur}px) saturate(150%)`,
          backgroundColor: `oklch(0.18 0 0 / ${settings.taskbarOpacity})`,
        }}
      >
        {APPS.map((app) => (
          <button
            key={app.id}
            onClick={() => toggle(app.id)}
            aria-label={app.label}
            className={`group relative flex size-11 items-center justify-center rounded-xl transition-all duration-200 hover:scale-105 hover:bg-foreground/10 ${
              open.includes(app.id) ? "bg-foreground/10" : ""
            }`}
          >
            <app.icon className="size-[18px] text-foreground/85" strokeWidth={1.4} />
            <span
              className={`absolute -bottom-0.5 h-[3px] w-[3px] rounded-full bg-foreground/70 transition-opacity ${
                open.includes(app.id) ? "opacity-100" : "opacity-0"
              }`}
            />
            <span className="pointer-events-none absolute -top-8 whitespace-nowrap rounded-md bg-foreground/10 px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-foreground/80 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
              {app.label}
            </span>
          </button>
        ))}
      </nav>
    </main>
  );
}

export function Desktop() {
  return (
    <SettingsProvider>
      <Shell />
    </SettingsProvider>
  );
}
