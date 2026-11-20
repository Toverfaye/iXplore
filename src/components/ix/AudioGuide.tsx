import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

type Status = "klaar" | "speelt" | "gepauzeerd" | "uit";

/** Audiobediening: afspelen, pauzeren, hervatten en volledig aan/uit. */
export function AudioGuide({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [status, setStatus] = useState<Status>("klaar");
  const [progress, setProgress] = useState(0);

  useEffect(() => () => ref.current?.pause(), []);

  const toggle = () => {
    const el = ref.current;
    if (!el || status === "uit") return;
    if (el.paused) void el.play().then(() => setStatus("speelt")).catch(() => undefined);
    else { el.pause(); setStatus("gepauzeerd"); }
  };
  const power = () => {
    const el = ref.current;
    if (!el) return;
    if (status === "uit") { setStatus("klaar"); return; }
    el.pause(); el.currentTime = 0; setProgress(0); setStatus("uit");
  };

  const off = status === "uit";
  const label = { klaar: "Klik om te luisteren", speelt: "Speelt af…", gepauzeerd: "Gepauzeerd", uit: "Audio uitgeschakeld" }[status];

  return (
    <div className={`pointer-events-auto flex items-center gap-3 rounded-xl border-2 bg-card p-2.5 pr-3 text-card-foreground shadow-soft ${status === "speelt" ? "border-secondary" : "border-primary"} ${off ? "opacity-70" : ""}`}>
      <audio ref={ref} src={src} preload="metadata"
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))}
        onEnded={() => { setStatus("klaar"); setProgress(0); }} />
      <button onClick={toggle} disabled={off} aria-label={status === "speelt" ? `Pauzeer ${title}` : `Speel ${title} af`}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition hover:scale-105 disabled:bg-muted disabled:text-muted-foreground">
        {status === "speelt" ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold leading-tight">{title}</p>
        <p className="text-xs text-muted-foreground" aria-live="polite">{label}</p>
        <div className="mt-1 h-1 w-32 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-secondary transition-all" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
      <button onClick={power} aria-label={off ? `Zet audio ${title} aan` : `Zet audio ${title} uit`} aria-pressed={!off}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-primary text-primary transition hover:bg-muted">
        {off ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>
    </div>
  );
}
