import { useState } from "react";
import { Search, RotateCcw, Gamepad2 } from "lucide-react";
import { useSettings, defaultSettings, type OsSettings } from "./settings";

export function BrowserApp() {
  const [query, setQuery] = useState("lovable");
  const [src, setSrc] = useState("/api/public/proxy?q=lovable");

  return (
    <div className="flex h-full flex-col bg-background/40">
      <form
        className="flex items-center gap-2 border-b border-border/40 px-3 py-2"
        onSubmit={(e) => {
          e.preventDefault();
          setSrc(`/api/public/proxy?q=${encodeURIComponent(query)}&t=${Date.now()}`);
        }}
      >
        <Search className="size-3.5 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search DuckDuckGo"
          className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          className="rounded-full border border-border/60 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          go
        </button>
      </form>
      <iframe
        title="DuckDuckGo proxy"
        src={src}
        className="min-h-0 flex-1 bg-background"
        sandbox="allow-forms allow-popups allow-popups-to-escape-sandbox"
      />
    </div>
  );
}

function Row({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-3 py-2 text-xs">
      <span className="w-32 shrink-0 text-muted-foreground">{label}</span>
      <span className="flex-1">{children}</span>
      {value ? <span className="w-10 text-right tabular-nums text-muted-foreground">{value}</span> : null}
    </label>
  );
}

function Slider({
  k,
  min,
  max,
  step,
}: {
  k: keyof OsSettings;
  min: number;
  max: number;
  step: number;
}) {
  const { settings, set } = useSettings();
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={settings[k] as number}
      onChange={(e) => set(k, Number(e.target.value) as never)}
      className="os-range w-full"
    />
  );
}

export function SettingsApp() {
  const { settings, set, reset } = useSettings();
  return (
    <div className="px-5 py-4">
      <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">appearance</p>
      <div className="mt-2 divide-y divide-border/30">
        <Row label="name">
          <input
            value={settings.osName}
            onChange={(e) => set("osName", e.target.value)}
            className="w-full rounded-md border border-border/50 bg-transparent px-2 py-1 text-xs outline-none focus:border-foreground/40"
          />
        </Row>
        <Row label="line hue" value={String(settings.hue)}>
          <Slider k="hue" min={0} max={360} step={1} />
        </Row>
        <Row label="contour lines" value={String(settings.levels)}>
          <Slider k="levels" min={4} max={30} step={1} />
        </Row>
        <Row label="line weight" value={settings.lineWidth.toFixed(1)}>
          <Slider k="lineWidth" min={0.4} max={4} step={0.1} />
        </Row>
        <Row label="flow speed" value={settings.speed.toFixed(1)}>
          <Slider k="speed" min={0} max={3} step={0.1} />
        </Row>
        <Row label="terrain scale" value={settings.scale.toFixed(1)}>
          <Slider k="scale" min={0.4} max={3} step={0.1} />
        </Row>
        <Row label="mouse pull" value={settings.mouseStrength.toFixed(1)}>
          <Slider k="mouseStrength" min={0} max={3} step={0.1} />
        </Row>
        <Row label="jelly" value={settings.jelly.toFixed(1)}>
          <Slider k="jelly" min={0} max={3} step={0.1} />
        </Row>
        <Row label="taskbar blur" value={String(settings.taskbarBlur)}>
          <Slider k="taskbarBlur" min={0} max={40} step={1} />
        </Row>
        <Row label="taskbar tint" value={settings.taskbarOpacity.toFixed(2)}>
          <Slider k="taskbarOpacity" min={0} max={0.8} step={0.01} />
        </Row>
      </div>
      <button
        onClick={reset}
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-border/60 px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
      >
        <RotateCcw className="size-3" /> reset to {defaultSettings.osName}
      </button>
    </div>
  );
}

export function StoreApp() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border/40 px-5 py-4">
        <div>
          <p className="text-sm font-medium tracking-tight">Store</p>
          <p className="text-[11px] text-muted-foreground">Games for contour os</p>
        </div>
        <div className="ml-auto flex gap-1">
          {["all", "arcade", "puzzle", "installed"].map((t, i) => (
            <span
              key={t}
              className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${
                i === 0 ? "bg-foreground/10 text-foreground" : "text-muted-foreground"
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
        <div className="rounded-2xl border border-dashed border-border/60 p-5">
          <Gamepad2 className="size-6 text-muted-foreground" />
        </div>
        <p className="text-sm">No games yet</p>
        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
          The shelves are empty. Anything published to contour os will show up here.
        </p>
      </div>
    </div>
  );
}
