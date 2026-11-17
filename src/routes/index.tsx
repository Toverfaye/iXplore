import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  type Answers, type LabId, emptyAnswers, sectors, challenges, techs, labs,
  buildRoute, sectorNoun, sectorLabel, challengeLabel,
} from "@/lib/experience";
import { Viewer360 } from "@/components/ix/Viewer360";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "iXplore – Jouw persoonlijke 360° innovatiereis | iXperium" },
      { name: "description", content: "Ontdek niet alleen wat iXperium heeft, maar vooral wat jij ermee kunt doen. Een gepersonaliseerde 360° tour langs robotica, XR, 3D-printen en AI." },
      { property: "og:title", content: "iXplore – Jouw persoonlijke 360° innovatiereis" },
      { property: "og:description", content: "Ontdek wat robotica, VR/AR, 3D-printen en AI voor jouw bedrijf kunnen betekenen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Experience,
});

const STEPS = ["welkom", "activiteit", "producten", "uitdaging", "technologie", "route", "tour", "samenwerking"] as const;
type Step = (typeof STEPS)[number];
const LABELS: Record<Step, string> = {
  welkom: "Welkom", activiteit: "Activiteit", producten: "Producten", uitdaging: "Uitdaging",
  technologie: "Technologie", route: "Jouw route", tour: "360° tour", samenwerking: "Samenwerken",
};

interface State {
  step: Step;
  answers: Answers;
  lab: LabId;
  visited: string[];
  saved: string[];
}
const initial: State = { step: "welkom", answers: emptyAnswers, lab: "robotics", visited: [], saved: [] };
const KEY = "ixplore-state-v1";

function Experience() {
  const [s, setS] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { const raw = sessionStorage.getItem(KEY); if (raw) setS({ ...initial, ...JSON.parse(raw) }); } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) sessionStorage.setItem(KEY, JSON.stringify(s)); }, [s, loaded]);

  const set = (p: Partial<State>) => setS((o) => ({ ...o, ...p }));
  const setA = (p: Partial<Answers>) => setS((o) => ({ ...o, answers: { ...o.answers, ...p } }));
  const idx = STEPS.indexOf(s.step);
  const go = (step: Step) => { set({ step }); if (typeof window !== "undefined") window.scrollTo({ top: 0 }); };
  const next = () => go(STEPS[Math.min(idx + 1, STEPS.length - 1)]!);
  const back = () => go(STEPS[Math.max(idx - 1, 0)]!);
  const restart = () => { sessionStorage.removeItem(KEY); setS(initial); };

  if (s.step === "welkom") return <Welcome onStart={next} />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header idx={idx} step={s.step} onJump={(st) => STEPS.indexOf(st) <= idx || s.answers.sector ? go(st) : null} onRestart={restart} />
      {s.step === "activiteit" && (
        <QuestionShell n={1} title="Wat doet jouw bedrijf?" sub="iXplore is gemaakt voor de maakindustrie. In welke tak zit jullie bedrijf?" onBack={back} onNext={next} canNext={!!s.answers.sector && !!s.answers.company.trim()}>
          <label className="mb-6 block">
            <span className="mb-2 block font-display text-lg">Bedrijfsnaam</span>
            <input className="w-full rounded-2xl border-2 border-foreground bg-card px-5 py-4 text-lg outline-none focus:ring-4 focus:ring-ring" placeholder="Bijv. Bakkerij Jansen" value={s.answers.company} onChange={(e) => setA({ company: e.target.value })} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sectors.map((x) => (
              <Choice key={x.id} active={s.answers.sector === x.id} onClick={() => setA({ sector: x.id })} icon={x.icon} label={x.label} />
            ))}
          </div>
        </QuestionShell>
      )}
      {s.step === "producten" && (
        <QuestionShell n={2} title="Wat maken of ontwikkelen jullie?" sub="Kort en concreet: we gebruiken dit in elk lab." onBack={back} onNext={next} canNext={s.answers.products.trim().length > 1}>
          <textarea rows={4} className="w-full rounded-2xl border-2 border-foreground bg-card px-5 py-4 text-lg outline-none focus:ring-4 focus:ring-ring" placeholder="Bijv. maatwerk keukens, kunststof onderdelen, verpakte maaltijden…" value={s.answers.products} onChange={(e) => setA({ products: e.target.value })} />
          <div className="mt-4 flex flex-wrap gap-2">
            {["maatwerk meubels", "medische hulpmiddelen", "kunststof onderdelen", "machineonderdelen", "voedingsmiddelen"].map((t) => (
              <button key={t} onClick={() => setA({ products: t })} className="rounded-full bg-muted px-4 py-2 text-sm font-semibold hover:bg-secondary">+ {t}</button>
            ))}
          </div>
        </QuestionShell>
      )}
      {s.step === "uitdaging" && (
        <QuestionShell n={3} title="Welke uitdaging of kans pak je aan?" sub="Kies wat nu het meest speelt." onBack={back} onNext={next} canNext={!!s.answers.challenge}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {challenges.map((c) => (
              <Choice key={c.id} active={s.answers.challenge === c.id} onClick={() => setA({ challenge: c.id })} label={c.label} desc={c.desc} />
            ))}
          </div>
        </QuestionShell>
      )}
      {s.step === "technologie" && (
        <QuestionShell n={4} title="Welke technologie trekt je?" sub="Optioneel — kies er zoveel als je wilt, of sla over." onBack={back} onNext={next} canNext nextLabel={s.answers.techs.length ? "Maak mijn route" : "Overslaan"}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {techs.map((t) => {
              const on = s.answers.techs.includes(t.id);
              return <Choice key={t.id} active={on} icon={t.icon} label={t.label}
                onClick={() => setA({ techs: on ? s.answers.techs.filter((x) => x !== t.id) : [...s.answers.techs, t.id] })} />;
            })}
          </div>
        </QuestionShell>
      )}
      {s.step === "route" && <RouteStep answers={s.answers} onBack={back} onStart={(lab) => { set({ lab }); next(); }} />}
      {s.step === "tour" && (
        <Tour state={s} setLab={(lab) => set({ lab })}
          onVisit={(k) => setS((o) => (o.visited.includes(k) ? o : { ...o, visited: [...o.visited, k] }))}
          onSave={(k) => setS((o) => ({ ...o, saved: o.saved.includes(k) ? o.saved.filter((x) => x !== k) : [...o.saved, k] }))}
          onFinish={next} />
      )}
      {s.step === "samenwerking" && <Collaborate state={s} onBack={back} onRestart={restart} />}
    </div>
  );
}

/* ---------- Welcome ---------- */
function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-ix-yellow animate-float" />
      <div className="absolute -bottom-32 -left-20 h-[28rem] w-[28rem] rounded-full bg-ix-cyan" />
      <div className="absolute bottom-24 right-[18%] h-40 w-40 rotate-12 rounded-[2.5rem] bg-ix-pink animate-float [animation-delay:1.5s]" />
      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-between px-6 py-8">
        <Logo light />
        <div className="max-w-3xl animate-rise py-16">
          <p className="mb-4 inline-block rounded-full bg-ix-yellow px-4 py-1 font-display text-ix-purple-deep">iXplore · 360° innovatiereis</p>
          <h1 className="text-5xl font-bold leading-[0.95] sm:text-7xl lg:text-8xl">
            Ontdek niet alleen wat iXperium heeft,
            <span className="mt-2 block text-ix-yellow">maar wat jij ermee kunt doen.</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg opacity-90 sm:text-xl">
            Beantwoord vier korte vragen. Daarna stap je in onze labs en zie je per technologie wat het voor jouw bedrijf betekent.
          </p>
          <button onClick={onStart} className="mt-10 rounded-full bg-ix-yellow px-10 py-5 font-display text-2xl font-semibold text-ix-purple-deep shadow-pop transition hover:-translate-y-1">
            Start mijn ontdekking →
          </button>
        </div>
        <p className="text-sm opacity-75">iXperium – Centre of Expertise · ± 6 minuten · werkt met muis, touch en VR-bril</p>
      </div>
    </main>
  );
}

function Logo({ light }: { light?: boolean }) {
  return (
    <div className={`font-display text-3xl font-bold tracking-tight ${light ? "text-primary-foreground" : "text-primary"}`}>
      i<span className="text-ix-cyan">X</span>perium
    </div>
  );
}

/* ---------- Header & progress ---------- */
function Header({ idx, step, onJump, onRestart }: { idx: number; step: Step; onJump: (s: Step) => void; onRestart: () => void }) {
  const pct = (idx / (STEPS.length - 1)) * 100;
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Logo />
        <nav className="hidden flex-1 justify-center gap-1 md:flex">
          {STEPS.slice(1).map((st, i) => (
            <button key={st} onClick={() => onJump(st)}
              className={`rounded-full px-3 py-1 text-sm font-semibold transition ${st === step ? "bg-primary text-primary-foreground" : i + 1 < idx ? "text-foreground hover:bg-muted" : "text-muted-foreground"}`}>
              {LABELS[st]}
            </button>
          ))}
        </nav>
        <span className="ml-auto text-sm font-semibold md:hidden">{LABELS[step]} · {idx}/{STEPS.length - 1}</span>
        <button onClick={onRestart} className="rounded-full border-2 border-foreground px-4 py-1.5 text-sm font-semibold hover:bg-secondary">↺ Opnieuw</button>
      </div>
      <div className="h-1.5 bg-muted">
        <div className="h-full bg-gradient-to-r from-ix-purple via-ix-pink to-ix-cyan transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </header>
  );
}

function QuestionShell({ n, title, sub, children, onBack, onNext, canNext, nextLabel = "Volgende" }: {
  n: number; title: string; sub: string; children: React.ReactNode; onBack: () => void; onNext: () => void; canNext: boolean; nextLabel?: string;
}) {
  const colors = ["bg-ix-cyan", "bg-ix-yellow", "bg-ix-pink", "bg-ix-cyan"];
  return (
    <main className="mx-auto max-w-5xl animate-rise px-6 py-12 sm:py-16">
      <div className="mb-10 flex items-start gap-5">
        <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-3xl font-display text-3xl font-bold text-ix-purple-deep ${colors[n - 1]}`}>{n}</div>
        <div>
          <h1 className="text-4xl font-bold leading-tight sm:text-6xl">{title}</h1>
          <p className="mt-2 text-lg text-muted-foreground">{sub}</p>
        </div>
      </div>
      {children}
      <div className="mt-10 flex justify-between">
        <button onClick={onBack} className="rounded-full px-6 py-3 font-semibold hover:bg-muted">← Terug</button>
        <button disabled={!canNext} onClick={onNext} className="rounded-full bg-primary px-8 py-4 font-display text-xl text-primary-foreground shadow-pop transition enabled:hover:-translate-y-0.5 disabled:opacity-40">
          {nextLabel} →
        </button>
      </div>
    </main>
  );
}

function Choice({ active, onClick, icon: Icon, label, desc }: { active: boolean; onClick: () => void; icon?: LucideIcon; label: string; desc?: string }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={`flex items-center gap-4 rounded-3xl border-2 p-5 text-left transition ${active ? "border-foreground bg-secondary shadow-pop -translate-y-0.5" : "border-border bg-card hover:border-foreground"}`}>
      {Icon && (
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 transition ${active ? "border-foreground bg-primary text-primary-foreground" : "border-border bg-muted text-primary"}`}>
          <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden />
        </span>
      )}
      <span>
        <span className="block font-display text-xl font-semibold">{label}</span>
        {desc && <span className="text-sm text-muted-foreground">{desc}</span>}
      </span>
      <span className={`ml-auto grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-foreground ${active ? "bg-primary text-primary-foreground" : ""}`}>{active ? "✓" : ""}</span>
    </button>
  );
}

/* ---------- Route ---------- */
const BG: Record<string, string> = { "ix-purple": "bg-ix-purple text-primary-foreground", "ix-pink": "bg-ix-pink text-ix-purple-deep", "ix-yellow": "bg-ix-yellow text-ix-purple-deep", "ix-cyan": "bg-ix-cyan text-ix-purple-deep" };

function RouteStep({ answers, onBack, onStart }: { answers: Answers; onBack: () => void; onStart: (l: LabId) => void }) {
  const route = useMemo(() => buildRoute(answers), [answers]);
  return (
    <main className="mx-auto max-w-6xl animate-rise px-6 py-12">
      <p className="font-display text-lg text-ix-pink">Speciaal voor {answers.company}</p>
      <h1 className="text-4xl font-bold sm:text-6xl">Jouw ontdekkingsroute</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Op basis van {sectorLabel(answers.sector).toLowerCase()}, {answers.products} en jullie uitdaging "{challengeLabel(answers.challenge).toLowerCase()}" raden we deze volgorde aan. Je kunt altijd vrij wisselen.
      </p>
      <ol className="mt-10 grid gap-5 md:grid-cols-2">
        {route.map(({ lab, reasons }, i) => (
          <li key={lab.id} className={`relative overflow-hidden rounded-[2rem] border-2 border-foreground shadow-pop ${i === 0 ? "md:col-span-2" : ""}`}>
            <img src={lab.pano} alt="" className={`w-full object-cover ${i === 0 ? "h-56" : "h-36"}`} loading="lazy" width={1920} height={960} />
            <div className="bg-card p-6">
              <div className="flex items-center gap-3">
                <span className={`grid h-10 w-10 place-items-center rounded-full font-display text-xl font-bold ${BG[lab.color]}`}>{i + 1}</span>
                <h2 className="text-2xl font-bold">{lab.name}</h2>
                {i === 0 && <span className="ml-auto rounded-full bg-secondary px-3 py-1 text-sm font-bold">Beste match</span>}
              </div>
              <p className="mt-2 text-muted-foreground">{lab.tagline}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {reasons.map((r) => <li key={r} className="rounded-full bg-muted px-3 py-1 text-sm font-semibold">{r}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 flex justify-between">
        <button onClick={onBack} className="rounded-full px-6 py-3 font-semibold hover:bg-muted">← Terug</button>
        <button onClick={() => onStart(route[0]!.lab.id)} className="rounded-full bg-primary px-8 py-4 font-display text-xl text-primary-foreground shadow-pop hover:-translate-y-0.5">Stap de labs in 🥽</button>
      </div>
    </main>
  );
}

/* ---------- Tour ---------- */
type TourStop = { lab: LabId; kind: "intro" | "spot" | "outro"; hid?: string };

function Tour({ state, setLab, onVisit, onSave, onFinish }: {
  state: State; setLab: (l: LabId) => void; onVisit: (k: string) => void; onSave: (k: string) => void; onFinish: () => void;
}) {
  const route = useMemo(() => buildRoute(state.answers), [state.answers]);
  const stops = useMemo<TourStop[]>(() => route.flatMap(({ lab: l }) => [
    { lab: l.id, kind: "intro" as const },
    ...l.hotspots.map((h) => ({ lab: l.id, kind: "spot" as const, hid: h.id })),
    { lab: l.id, kind: "outro" as const },
  ]), [route]);
  const [guided, setGuided] = useState(true);
  const [auto, setAuto] = useState(false);
  const [pos, setPos] = useState(() => Math.max(0, stops.findIndex((x) => x.lab === state.lab)));
  const lab = labs.find((l) => l.id === state.lab)!;
  const [active, setActive] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ yaw: number; pitch: number } | null>(null);
  const hot = lab.hotspots.find((h) => h.id === active);
  const total = labs.reduce((n, l) => n + l.hotspots.length, 0);
  const noun = sectorNoun(state.answers.sector);
  const stop = stops[pos];
  const routeIdx = route.findIndex((r) => r.lab.id === lab.id);
  const reasons = route[routeIdx]?.reasons ?? [];
  const nextLab = route[routeIdx + 1]?.lab;

  const open = (id: string) => {
    const h = lab.hotspots.find((x) => x.id === id);
    setActive(id); onVisit(`${lab.id}:${id}`);
    if (h) setFocus({ yaw: h.yaw, pitch: h.pitch });
    if (guided) { const i = stops.findIndex((x) => x.lab === lab.id && x.hid === id); if (i >= 0) setPos(i); }
  };

  // Gids-modus: elke stop stuurt camera, lab en info-kaart aan
  useEffect(() => {
    if (!guided || !stop) return;
    if (stop.lab !== state.lab) setLab(stop.lab);
    const l = labs.find((x) => x.id === stop.lab)!;
    if (stop.kind === "spot") {
      const h = l.hotspots.find((x) => x.id === stop.hid)!;
      setActive(h.id); onVisit(`${l.id}:${h.id}`); setFocus({ yaw: h.yaw, pitch: h.pitch });
    } else {
      setActive(null); setFocus({ yaw: stop.kind === "intro" ? -30 : 30, pitch: 0 });
    }
  }, [pos, guided]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!guided || !auto) return;
    if (pos >= stops.length - 1) { setAuto(false); return; }
    const t = setTimeout(() => setPos((p) => p + 1), stop?.kind === "spot" ? 9000 : 6000);
    return () => clearTimeout(t);
  }, [auto, guided, pos, stops.length, stop?.kind]);

  const go = (d: number) => { setAuto(false); setPos((p) => Math.min(stops.length - 1, Math.max(0, p + d))); };
  const jumpLab = (id: LabId) => {
    setActive(null);
    if (guided) setPos(stops.findIndex((x) => x.lab === id && x.kind === "intro"));
    else setLab(id);
  };

  const spotNum = stop?.kind === "spot" ? lab.hotspots.findIndex((h) => h.id === stop.hid) + 1 : 0;

  return (
    <main className="flex h-[calc(100dvh-62px)] flex-col">
      <div className="flex items-center gap-2 overflow-x-auto border-b border-border bg-card px-4 py-2">
        {route.map(({ lab: l }, i) => {
          const seen = l.hotspots.filter((h) => state.visited.includes(`${l.id}:${h.id}`)).length;
          return (
            <button key={l.id} onClick={() => jumpLab(l.id)}
              className={`flex shrink-0 items-center gap-2 rounded-full border-2 px-4 py-2 font-semibold transition ${l.id === lab.id ? "border-foreground " + BG[l.color] : "border-border hover:border-foreground"}`}>
              <span className="font-display">{i + 1}.</span> {l.name}
              <span className="rounded-full bg-background/70 px-2 text-xs text-foreground">{seen}/{l.hotspots.length}</span>
            </button>
          );
        })}
        <div className="ml-auto flex shrink-0 rounded-full border-2 border-foreground p-0.5 text-sm font-bold">
          <button onClick={() => setGuided(true)} className={`rounded-full px-3 py-1.5 ${guided ? "bg-primary text-primary-foreground" : ""}`}>Rondleiding</button>
          <button onClick={() => { setGuided(false); setAuto(false); }} className={`rounded-full px-3 py-1.5 ${!guided ? "bg-primary text-primary-foreground" : ""}`}>Vrij verkennen</button>
        </div>
        <button onClick={onFinish} className="shrink-0 rounded-full bg-primary px-5 py-2 font-display text-primary-foreground">Afronden →</button>
      </div>

      <div className="relative flex-1">
        <Viewer360 lab={lab} activeId={active} visited={state.visited} onHotspot={open} focus={focus} />

        {guided && (
          <div className="absolute inset-x-0 top-0 h-1.5 bg-background/30">
            <div className="h-full bg-secondary transition-all duration-700" style={{ width: `${((pos + 1) / stops.length) * 100}%` }} />
          </div>
        )}

        {(!guided || stop?.kind !== "spot") && (
          <div className="pointer-events-none absolute left-4 top-5 max-w-sm">
            {!guided && (
              <>
                <div className={`pointer-events-auto rounded-3xl p-5 shadow-soft ${BG[lab.color]}`}>
                  <h2 className="text-3xl font-bold leading-none">{lab.name}</h2>
                  <p className="mt-1 opacity-90">{lab.tagline}</p>
                  <p className="mt-3 text-sm opacity-80">Sleep om rond te kijken · klik op de genummerde punten</p>
                </div>
                <div className="pointer-events-auto mt-3 flex flex-wrap gap-2">
                  {lab.hotspots.map((h, i) => (
                    <button key={h.id} onClick={() => open(h.id)}
                      className={`rounded-full border-2 border-foreground px-3 py-1 text-sm font-bold ${active === h.id ? "bg-secondary" : state.visited.includes(`${lab.id}:${h.id}`) ? "bg-accent" : "bg-card"}`}>
                      {i + 1}. {h.title}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {guided && stop && stop.kind !== "spot" && (
          <div key={pos} className="absolute inset-0 grid animate-rise place-items-center p-4">
            <div className={`max-w-lg rounded-[2rem] border-2 border-foreground p-8 text-center shadow-pop ${BG[lab.color]}`}>
              {stop.kind === "intro" ? (
                <>
                  <p className="font-display text-sm font-bold uppercase tracking-widest opacity-80">Stop {routeIdx + 1} van {route.length} · jouw route</p>
                  <h2 className="mt-2 text-4xl font-bold leading-tight">Welkom in het {lab.name}</h2>
                  <p className="mt-2 text-lg opacity-90">{lab.tagline}</p>
                  <ul className="mt-4 space-y-1 text-sm font-semibold">
                    {reasons.map((r) => <li key={r}>✓ {r}</li>)}
                  </ul>
                  <p className="mt-4 text-sm opacity-80">Je gids laat je {lab.hotspots.length} plekken zien die relevant zijn voor {state.answers.company || "jouw bedrijf"}.</p>
                </>
              ) : (
                <>
                  <p className="font-display text-sm font-bold uppercase tracking-widest opacity-80">{lab.name} afgerond</p>
                  <h2 className="mt-2 text-3xl font-bold leading-tight">
                    {nextLab ? `Loop mee naar het ${nextLab.name}` : "Je hebt de hele rondleiding gezien!"}
                  </h2>
                  <p className="mt-3 opacity-90">
                    {lab.hotspots.filter((h) => state.saved.includes(`${lab.id}:${h.id}`)).length} van {lab.hotspots.length} toepassingen bewaard in je overzicht.
                  </p>
                  {!nextLab && (
                    <button onClick={onFinish} className="mt-5 rounded-full bg-primary px-6 py-3 font-display text-lg text-primary-foreground">Bekijk mijn overzicht →</button>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-card px-4 py-2 text-sm font-bold shadow-soft">
          {state.visited.length}/{total} toepassingen ontdekt
        </div>

        {guided && (
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-foreground bg-card p-1.5 shadow-pop">
            <button onClick={() => go(-1)} disabled={pos === 0} className="rounded-full px-4 py-2 font-bold hover:bg-muted disabled:opacity-40">← Vorige</button>
            <button onClick={() => setAuto((v) => !v)} className="rounded-full bg-secondary px-4 py-2 font-bold" aria-label={auto ? "Pauzeer" : "Automatisch afspelen"}>
              {auto ? "❚❚ Pauze" : "▶ Auto"}
            </button>
            <span className="hidden px-2 text-sm font-semibold text-muted-foreground sm:inline">{pos + 1}/{stops.length}</span>
            <button onClick={() => go(1)} disabled={pos === stops.length - 1} className="rounded-full bg-primary px-5 py-2 font-display text-primary-foreground disabled:opacity-40">
              {stop?.kind === "outro" && nextLab ? "Naar volgend lab →" : "Volgende →"}
            </button>
          </div>
        )}

        {hot && (
          <aside key={hot.id} className="absolute inset-x-3 bottom-20 max-h-[60%] animate-rise overflow-y-auto rounded-[2rem] border-2 border-foreground bg-card p-6 shadow-pop sm:inset-x-auto sm:right-4 sm:top-5 sm:bottom-auto sm:w-[26rem]">
            <div className="flex items-start justify-between gap-3">
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold uppercase tracking-wide">
                {guided && spotNum ? `Plek ${spotNum}/${lab.hotspots.length} · ` : ""}{hot.tech}
              </span>
              {!guided && <button onClick={() => setActive(null)} aria-label="Sluiten" className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted">✕</button>}
            </div>
            <h3 className="mt-3 text-3xl font-bold leading-tight">{hot.title}</h3>
            <p className="mt-2 text-muted-foreground">{hot.what}</p>
            <div className="mt-5 rounded-3xl bg-secondary p-5">
              <p className="font-display text-sm font-semibold uppercase">Wat kan {state.answers.company || "jouw bedrijf"} hiermee?</p>
              <p className="mt-2 text-lg font-semibold leading-snug">{hot.apply(state.answers, noun)}</p>
            </div>
            <p className="mt-4 rounded-2xl border-2 border-dashed border-border p-4 text-sm">💡 {hot.example}</p>
            {(() => {
              const k = `${lab.id}:${hot.id}`; const on = state.saved.includes(k);
              return (
                <button onClick={() => onSave(k)} className={`mt-5 w-full rounded-full border-2 border-foreground py-3 font-display text-lg ${on ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                  {on ? "★ Bewaard in mijn overzicht" : "☆ Bewaar voor mijn overzicht"}
                </button>
              );
            })()}
          </aside>
        )}
      </div>
    </main>
  );
}

/* ---------- Collaborate ---------- */
function Collaborate({ state, onBack, onRestart }: { state: State; onBack: () => void; onRestart: () => void }) {
  const a = state.answers;
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", format: "Kennismaking op locatie" });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [sent, setSent] = useState(false);
  const noun = sectorNoun(a.sector);
  const savedItems = state.saved.map((k) => {
    const [lid, hid] = k.split(":");
    const lab = labs.find((l) => l.id === lid)!;
    return { lab, h: lab.hotspots.find((h) => h.id === hid)! };
  }).filter((x) => x.h);
  const top = buildRoute(a)[0]!.lab;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: { name?: string; email?: string } = {};
    if (form.name.trim().length < 2) er.name = "Vul je naam in";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) er.email = "Vul een geldig e-mailadres in";
    setErrors(er);
    if (!Object.keys(er).length) setSent(true);
  };

  if (sent) return (
    <main className="mx-auto max-w-3xl animate-rise px-6 py-20 text-center">
      <div className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-ix-yellow text-6xl shadow-pop">🎉</div>
      <h1 className="mt-8 text-5xl font-bold">Bedankt, {form.name.split(" ")[0]}!</h1>
      <p className="mt-4 text-xl text-muted-foreground">We nemen binnen twee werkdagen contact op met {a.company} om een "{form.format.toLowerCase()}" te plannen. Startpunt: het {top.name}.</p>
      <button onClick={onRestart} className="mt-10 rounded-full bg-primary px-8 py-4 font-display text-xl text-primary-foreground shadow-pop">↺ Start opnieuw</button>
    </main>
  );

  const field = "w-full rounded-2xl border-2 border-foreground bg-card px-4 py-3 outline-none focus:ring-4 focus:ring-ring";
  return (
    <main className="mx-auto grid max-w-7xl animate-rise gap-8 px-6 py-12 lg:grid-cols-[1.1fr_1fr]">
      <section>
        <p className="font-display text-lg text-ix-pink">Persoonlijk overzicht</p>
        <h1 className="text-4xl font-bold sm:text-6xl">Dit kan {a.company} met iXperium</h1>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["Sector", sectorLabel(a.sector)], ["Product", a.products], ["Uitdaging", challengeLabel(a.challenge)], ["Ontdekt", `${state.visited.length} toepassingen`]].map(([k, v], i) => (
            <div key={k} className={`rounded-3xl p-4 ${["bg-ix-cyan", "bg-ix-yellow", "bg-ix-pink", "bg-muted"][i]} text-ix-purple-deep`}>
              <p className="text-xs font-bold uppercase">{k}</p><p className="mt-1 font-display text-lg leading-tight">{v}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-10 text-2xl font-bold">Jouw bewaarde kansen</h2>
        {savedItems.length === 0 ? (
          <p className="mt-2 text-muted-foreground">Je hebt nog niets bewaard. <button onClick={onBack} className="font-bold underline">Terug naar de labs</button> en klik op ☆ bij een toepassing.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {savedItems.map(({ lab, h }) => (
              <li key={lab.id + h.id} className="rounded-3xl border-2 border-foreground bg-card p-5">
                <div className="flex items-center gap-2"><span className={`rounded-full px-3 py-0.5 text-xs font-bold ${BG[lab.color]}`}>{lab.name}</span><span className="font-display text-lg">{h.title}</span></div>
                <p className="mt-2">{h.apply(a, noun)}</p>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8 rounded-3xl bg-primary p-6 text-primary-foreground">
          <p className="font-display text-sm uppercase opacity-80">Aanbevolen eerste stap</p>
          <p className="mt-1 text-2xl font-bold">Een co-creatiesessie in het {top.name}</p>
          <p className="mt-1 opacity-90">Samen met onderzoekers en studenten vertalen we jullie uitdaging naar een concreet experiment.</p>
        </div>
      </section>

      <form onSubmit={submit} noValidate className="h-fit rounded-[2rem] border-2 border-foreground bg-card p-6 shadow-pop sm:p-8">
        <h2 className="text-3xl font-bold">Start een samenwerking</h2>
        <p className="mt-1 text-muted-foreground">Je antwoorden en bewaarde kansen sturen we automatisch mee.</p>
        <div className="mt-6 space-y-4">
          <label className="block"><span className="mb-1 block font-semibold">Naam *</span>
            <input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            {errors.name && <span className="text-sm font-semibold text-destructive">{errors.name}</span>}</label>
          <label className="block"><span className="mb-1 block font-semibold">E-mail *</span>
            <input type="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            {errors.email && <span className="text-sm font-semibold text-destructive">{errors.email}</span>}</label>
          <label className="block"><span className="mb-1 block font-semibold">Telefoon</span>
            <input className={field} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <fieldset><legend className="mb-2 font-semibold">Hoe wil je verder?</legend>
            <div className="flex flex-wrap gap-2">
              {["Kennismaking op locatie", "Online gesprek", "Co-creatiesessie"].map((f) => (
                <button type="button" key={f} onClick={() => setForm({ ...form, format: f })}
                  className={`rounded-full border-2 border-foreground px-4 py-2 text-sm font-semibold ${form.format === f ? "bg-secondary" : ""}`}>{f}</button>
              ))}
            </div></fieldset>
          <label className="block"><span className="mb-1 block font-semibold">Bericht</span>
            <textarea rows={3} className={field} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
        </div>
        <button type="submit" className="mt-6 w-full rounded-full bg-primary py-4 font-display text-xl text-primary-foreground hover:opacity-90">Verstuur aanvraag →</button>
        <div className="mt-4 flex justify-between text-sm">
          <button type="button" onClick={onBack} className="font-semibold hover:underline">← Terug naar de labs</button>
          <button type="button" onClick={onRestart} className="font-semibold hover:underline">↺ Opnieuw beginnen</button>
        </div>
      </form>
    </main>
  );
}
