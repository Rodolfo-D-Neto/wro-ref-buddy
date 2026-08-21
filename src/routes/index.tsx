import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Painel do Juiz | WRO Double Tennis 2026" },
      {
        name: "description",
        content:
          "Painel do juiz para WRO Double Tennis 2026: cronômetro sorteado, timers de infração, placar em tempo real e sorteio de posições.",
      },
      { property: "og:title", content: "Painel do Juiz | WRO Double Tennis 2026" },
      {
        property: "og:description",
        content:
          "Cronômetro, timers de regra, placar e sorteio de mesa para arbitrar partidas de WRO Double Tennis 2026.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JudgePanel,
});

/* ---------------------------------------------------------------- */
/* Áudio: bipes curtos gerados via Web Audio API (sem arquivos)      */
/* ---------------------------------------------------------------- */
function useBeep() {
  const ctxRef = useRef<AudioContext | null>(null);

  return useCallback((freq = 880, duration = 0.25, times = 1) => {
    if (typeof window === "undefined") return;
    try {
      const Ctx = window.AudioContext ?? (window as any).webkitAudioContext;
      if (!Ctx) return;
      ctxRef.current ??= new Ctx();
      const ctx = ctxRef.current;
      void ctx.resume();
      for (let i = 0; i < times; i++) {
        const start = ctx.currentTime + i * (duration + 0.1);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      }
    } catch {
      /* áudio bloqueado pelo navegador — silencioso */
    }
  }, []);
}

/** Formata segundos em MM:SS */
function fmt(totalSeconds: number) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/* ---------------------------------------------------------------- */
/* Componentes de UI base (sem classes de cor hardcoded)             */
/* ---------------------------------------------------------------- */
type BigBtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "success" | "danger" | "neutral" | "purple" | "info";
  size?: "md" | "lg";
};

function BigButton({ tone = "neutral", size = "md", className = "", ...rest }: BigBtnProps) {
  const tones: Record<string, string> = {
    primary: "bg-primary text-primary-foreground hover:brightness-110",
    success: "bg-success text-success-foreground hover:brightness-110",
    danger: "bg-destructive text-destructive-foreground hover:brightness-110",
    purple: "bg-purple text-purple-foreground hover:brightness-110",
    info: "bg-info text-info-foreground hover:brightness-110",
    neutral: "bg-secondary text-secondary-foreground hover:bg-accent",
  };
  const sizes = {
    md: "px-4 py-3 text-base rounded-xl",
    lg: "px-5 py-6 text-2xl rounded-2xl tracking-wide",
  };
  return (
    <button
      {...rest}
      className={`select-none font-bold uppercase transition-all active:scale-95 disabled:opacity-40 disabled:active:scale-100 ${tones[tone]} ${sizes[size]} ${className}`}
    />
  );
}

function Card({
  title,
  children,
  accent,
}: {
  title: string;
  children: React.ReactNode;
  accent?: "orange" | "purple" | "none";
}) {
  const bar =
    accent === "orange" ? "bg-orange" : accent === "purple" ? "bg-purple" : "bg-border";
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <span className={`h-6 w-1.5 rounded-full ${bar}`} />
        <h2 className="text-lg font-extrabold uppercase tracking-widest text-card-foreground">
          {title}
        </h2>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Cronômetro auxiliar (regras de 5s e 10s)                          */
/* ---------------------------------------------------------------- */
function AuxTimer({
  label,
  duration,
  tone,
  onExpire,
}: {
  label: string;
  duration: number;
  tone: "purple" | "orange";
  onExpire: (label: string) => void;
}) {
  const [remaining, setRemaining] = useState<number | null>(null);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (remaining === null) return;
    const id = window.setInterval(() => {
      setRemaining((r) => {
        if (r === null) return r;
        const next = +(r - 0.1).toFixed(1);
        if (next <= 0) {
          window.clearInterval(id);
          setExpired(true);
          onExpire(label);
          return 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [remaining !== null, label, onExpire]); // eslint-disable-line react-hooks/exhaustive-deps

  const running = remaining !== null && !expired;
  const pct = remaining === null ? 100 : (remaining / duration) * 100;
  const barColor = expired ? "bg-destructive" : tone === "purple" ? "bg-purple" : "bg-orange";

  const reset = () => {
    setExpired(false);
    setRemaining(null);
  };

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors ${
        expired ? "border-destructive animate-danger" : "border-border bg-secondary/40"
      }`}
    >
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="timer-digits text-3xl font-bold">
          {remaining === null ? `${duration}.0` : remaining.toFixed(1)}s
        </span>
      </div>

      <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ease-linear ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {expired && (
        <p className="mt-3 text-center text-lg font-black uppercase text-destructive-foreground">
          Infração — {label}
        </p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <BigButton
          tone={tone === "purple" ? "purple" : "primary"}
          onClick={() => {
            setExpired(false);
            setRemaining(duration);
          }}
          disabled={running}
        >
          Iniciar
        </BigButton>
        <BigButton tone="neutral" onClick={reset} disabled={remaining === null}>
          Cancelar
        </BigButton>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Placar de uma equipe                                              */
/* ---------------------------------------------------------------- */
function TeamScore({
  name,
  color,
  orange,
  purple,
  setOrange,
  setPurple,
  isLeading,
}: {
  name: string;
  color: string;
  orange: number;
  purple: number;
  setOrange: (n: number) => void;
  setPurple: (n: number) => void;
  isLeading: boolean;
}) {
  const total = orange * 1 + purple * -2;

  const Counter = ({
    label,
    value,
    onChange,
    tone,
    points,
  }: {
    label: string;
    value: number;
    onChange: (n: number) => void;
    tone: "orange" | "purple";
    points: string;
  }) => (
    <div className="rounded-xl border border-border bg-secondary/40 p-3">
      <div className="flex items-center gap-2">
        <span
          className={`h-4 w-4 rounded-full ${tone === "orange" ? "bg-orange" : "bg-purple"}`}
        />
        <span className="text-sm font-bold uppercase">{label}</span>
        <span className="ml-auto text-xs font-semibold text-muted-foreground">{points}</span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <BigButton tone="neutral" onClick={() => onChange(Math.max(0, value - 1))}>
          −
        </BigButton>
        <span className="timer-digits flex-1 text-center text-4xl font-black">{value}</span>
        <BigButton tone={tone === "orange" ? "primary" : "purple"} onClick={() => onChange(value + 1)}>
          +
        </BigButton>
      </div>
    </div>
  );

  return (
    <div
      className={`rounded-2xl border p-3 ${
        isLeading ? "border-success bg-success/10" : "border-border bg-card"
      }`}
    >
      <h3 className="flex items-center justify-center gap-2 text-center text-lg font-black uppercase tracking-widest">
        <span
          className="h-4 w-4 shrink-0 rounded-full border border-border"
          style={{ backgroundColor: color }}
        />
        {name}
      </h3>
      <p className="timer-digits mt-1 text-center text-5xl font-black">{total}</p>
      <p className="mb-3 text-center text-xs font-semibold uppercase text-muted-foreground">
        {isLeading ? "Liderando (menor pontuação)" : "Pontuação total"}
      </p>
      <div className="space-y-2">
        <Counter
          label="Bolas Laranjas"
          value={orange}
          onChange={setOrange}
          tone="orange"
          points="+1 cada"
        />
        <Counter
          label="Bolas Roxas"
          value={purple}
          onChange={setPurple}
          tone="purple"
          points="−2 cada"
        />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Equipes e histórico de partidas                                   */
/* ---------------------------------------------------------------- */
export type Team = { name: string; color: string };

export type MatchRecord = {
  id: string;
  round: number;
  game: number;
  time: string;
  aName: string;
  aColor: string;
  aTotal: number;
  bName: string;
  bColor: string;
  bTotal: number;
  winner: string;
};

const TEAM_COLORS = ["#f97316", "#22d3ee", "#22c55e", "#a855f7", "#facc15", "#ef4444"];

function TeamSetup({
  label,
  team,
  onChange,
}: {
  label: string;
  team: Team;
  onChange: (t: Team) => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-secondary/40 p-3">
      <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
        {label}
      </label>
      <input
        value={team.name}
        onChange={(e) => onChange({ ...team, name: e.target.value })}
        placeholder="Nome da equipe"
        className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-lg font-bold text-foreground outline-none focus:border-primary"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {TEAM_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Cor ${c}`}
            onClick={() => onChange({ ...team, color: c })}
            className={`h-9 w-9 rounded-full border-2 transition-transform active:scale-95 ${
              team.color === c ? "border-foreground scale-110" : "border-border"
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Sorteio de posições (Regra 6.12)                                  */
/* ---------------------------------------------------------------- */
type Draw = {
  time: string;
  oranges: ("A" | "B")[]; // 4 lançamentos
  purpleLine: ("A" | "B")[]; // 2 lançamentos
};

const flip = (): "A" | "B" => (Math.random() < 0.5 ? "A" : "B");

function makeDraw(): Draw {
  const now = new Date();
  return {
    time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
    oranges: [flip(), flip(), flip(), flip()],
    purpleLine: [flip(), flip()],
  };
}

/* ---------------------------------------------------------------- */
/* Painel principal                                                  */
/* ---------------------------------------------------------------- */
function JudgePanel() {
  const beep = useBeep();

  /* --- Cronômetro principal --- */
  const [duration, setDuration] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const alerts = useRef({ ten: false, thirty: false });
  const [orangeRuleActive, setOrangeRuleActive] = useState(false);

  const elapsed = duration === null ? 0 : duration - remaining;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((r) => {
        const next = +(r - 0.1).toFixed(1);
        if (next <= 0) {
          setRunning(false);
          beep(440, 0.5, 3);
          return 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [running, beep]);

  // Alertas por tempo decorrido (10s e 30s de partida)
  useEffect(() => {
    if (duration === null) return;
    if (!alerts.current.ten && elapsed >= 10) {
      alerts.current.ten = true;
      setFlash("Verificar Movimento Inicial");
      beep(1200, 0.15, 2);
      window.setTimeout(() => setFlash(null), 2000);
    }
    if (!alerts.current.thirty && elapsed >= 30) {
      alerts.current.thirty = true;
      setOrangeRuleActive(true);
      beep(700, 0.2, 2);
    }
  }, [elapsed, duration, beep]);

  const drawDuration = () => {
    const secs = Math.random() < 0.5 ? 60 : 120; // apenas 1min ou 2min
    setRunning(false);
    setDuration(secs);
    setRemaining(secs);
    alerts.current = { ten: false, thirty: false };
    setOrangeRuleActive(false);
    setFlash(null);
  };

  const resetTimer = () => {
    setRunning(false);
    setDuration(null);
    setRemaining(0);
    alerts.current = { ten: false, thirty: false };
    setOrangeRuleActive(false);
    setFlash(null);
  };

  /* --- Timers auxiliares --- */
  const [auxAlert, setAuxAlert] = useState<string | null>(null);
  const handleExpire = useCallback(
    (label: string) => {
      beep(300, 0.4, 3);
      setAuxAlert(label);
      window.setTimeout(() => setAuxAlert(null), 2500);
    },
    [beep],
  );

  /* --- Placar --- */
  const [aOrange, setAOrange] = useState(0);
  const [aPurple, setAPurple] = useState(0);
  const [bOrange, setBOrange] = useState(0);
  const [bPurple, setBPurple] = useState(0);
  const totalA = aOrange - 2 * aPurple;
  const totalB = bOrange - 2 * bPurple;

  /* --- Equipes --- */
  const [teamA, setTeamA] = useState<Team>({ name: "Equipe A", color: "#f97316" });
  const [teamB, setTeamB] = useState<Team>({ name: "Equipe B", color: "#a855f7" });

  /* --- Histórico de partidas --- */
  const [matches, setMatches] = useState<MatchRecord[]>([]);

  /* --- Série melhor de 3 --- */
  const [series, setSeries] = useState<MatchRecord[]>([]);
  const nameA = teamA.name || "Equipe A";
  const nameB = teamB.name || "Equipe B";
  const winsA = series.filter((m) => m.winner === m.aName).length;
  const winsB = series.filter((m) => m.winner === m.bName).length;
  const seriesDecided = winsA >= 2 || winsB >= 2 || series.length >= 3;
  const seriesChampion = winsA >= 2 ? series[0]?.aName ?? nameA : winsB >= 2 ? series[0]?.bName ?? nameB : null;

  const resetScore = () => {
    setAOrange(0);
    setAPurple(0);
    setBOrange(0);
    setBPurple(0);
  };

  const finishMatch = () => {
    if (seriesDecided) return;
    const now = new Date();
    const winner = totalA === totalB ? "empate" : totalA < totalB ? nameA : nameB;
    const record: MatchRecord = {
      id: `${now.getTime()}`,
      round: matches.length + 1,
      game: series.length + 1,
      time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      aName: nameA,
      aColor: teamA.color,
      aTotal: totalA,
      bName: nameB,
      bColor: teamB.color,
      bTotal: totalB,
      winner,
    };
    setMatches((prev) => [record, ...prev]);
    setSeries((prev) => [...prev, record]);
    beep(900, 0.2, 2);
    resetScore();
  };

  const newSeries = () => {
    setSeries([]);
    resetScore();
  };



  /* --- Sorteio --- */
  const [current, setCurrent] = useState<Draw | null>(null);
  const [history, setHistory] = useState<Draw[]>([]);
  const generateDraw = () => {
    setCurrent((prev) => {
      if (prev) setHistory((h) => [prev, ...h].slice(0, 30));
      return makeDraw();
    });
  };

  const progress = duration ? (elapsed / duration) * 100 : 0;

  return (
    <main className="min-h-screen bg-background pb-16">
      {/* Overlays de alerta */}
      {flash && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-warning/30 animate-flash">
          <p className="rounded-2xl bg-card px-6 py-4 text-center text-3xl font-black uppercase text-foreground shadow-2xl">
            {flash}
          </p>
        </div>
      )}
      {auxAlert && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-destructive/70">
          <p className="px-6 text-center text-4xl font-black uppercase text-destructive-foreground">
            {auxAlert}
          </p>
        </div>
      )}

      {/* Cabeçalho */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 px-4 py-3 backdrop-blur">
        <h1 className="text-center text-xl font-black uppercase tracking-[0.2em]">
          Painel do Juiz
        </h1>
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-primary">
          WRO Double Tennis 2026
        </p>
      </header>

      <div className="mx-auto max-w-3xl space-y-4 p-4">
        {/* 0. Cadastro de equipes */}
        <Card title="Equipes">
          <div className="grid gap-3 sm:grid-cols-2">
            <TeamSetup label="Equipe 1" team={teamA} onChange={setTeamA} />
            <TeamSetup label="Equipe 2" team={teamB} onChange={setTeamB} />
          </div>
        </Card>

        {/* 1. Cronômetro principal */}
        <Card title="Cronômetro da Partida" accent="orange">
          <p className="timer-digits text-center text-7xl font-black leading-none sm:text-8xl">
            {duration === null ? "00:00" : fmt(remaining)}
          </p>
          <p className="mt-2 text-center text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            {duration === null
              ? "Sorteie a duração da partida"
              : `Decorrido ${fmt(elapsed)} de ${fmt(duration)}`}
          </p>

          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-orange transition-[width] duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          {orangeRuleActive && (
            <p className="mt-3 rounded-xl bg-orange px-4 py-3 text-center text-lg font-black uppercase text-orange-foreground">
              Regra das Bolas Laranjas Ativa
            </p>
          )}

          <div className="mt-4 grid grid-cols-3 gap-2">
            <BigButton
              tone="success"
              size="lg"
              onClick={() => setRunning(true)}
              disabled={duration === null || running || remaining <= 0}
            >
              Start
            </BigButton>
            <BigButton
              tone="danger"
              size="lg"
              onClick={() => setRunning(false)}
              disabled={!running}
            >
              Stop
            </BigButton>
            <BigButton tone="neutral" size="lg" onClick={resetTimer} disabled={duration === null}>
              Reset
            </BigButton>
          </div>

          <BigButton tone="primary" size="lg" className="mt-2 w-full" onClick={drawDuration}>
            Sortear Duração (1:00 – 2:00)
          </BigButton>
        </Card>

        {/* 2. Cronômetros auxiliares */}
        <Card title="Timers de Infração" accent="purple">
          <div className="grid gap-3 sm:grid-cols-2">
            <AuxTimer
              label="Regra de Posse (5s)"
              duration={5}
              tone="purple"
              onExpire={handleExpire}
            />
            <AuxTimer
              label="Bolas Laranjas (10s)"
              duration={10}
              tone="orange"
              onExpire={handleExpire}
            />
          </div>
        </Card>

        {/* 3. Placar */}
        <Card title="Placar (vence a menor pontuação)">
          <div className="grid gap-3 sm:grid-cols-2">
            <TeamScore
              name={teamA.name}
              color={teamA.color}
              orange={aOrange}
              purple={aPurple}
              setOrange={setAOrange}
              setPurple={setAPurple}
              isLeading={totalA < totalB}
            />
            <TeamScore
              name={teamB.name}
              color={teamB.color}
              orange={bOrange}
              purple={bPurple}
              setOrange={setBOrange}
              setPurple={setBPurple}
              isLeading={totalB < totalA}
            />
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <BigButton tone="success" onClick={finishMatch} disabled={seriesDecided}>
              {seriesDecided ? "Série Encerrada" : `Finalizar Partida 0${series.length + 1}`}
            </BigButton>
            <BigButton tone="neutral" onClick={resetScore}>
              Zerar Placar
            </BigButton>
          </div>
        </Card>

        {/* 3a. Série melhor de 3 */}
        <Card title="Série — Melhor de 3" accent="orange">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-border bg-secondary/40 p-3 text-center">
              <p className="flex items-center justify-center gap-2 text-sm font-bold">
                <span
                  className="h-3 w-3 rounded-full border border-border"
                  style={{ backgroundColor: teamA.color }}
                />
                {nameA}
              </p>
              <p className="timer-digits text-4xl font-black text-orange">{winsA}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">vitórias</p>
            </div>
            <div className="rounded-xl border border-border bg-secondary/40 p-3 text-center">
              <p className="flex items-center justify-center gap-2 text-sm font-bold">
                <span
                  className="h-3 w-3 rounded-full border border-border"
                  style={{ backgroundColor: teamB.color }}
                />
                {nameB}
              </p>
              <p className="timer-digits text-4xl font-black text-purple">{winsB}</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">vitórias</p>
            </div>
          </div>

          <ul className="mt-3 space-y-2">
            {[1, 2, 3].map((n) => {
              const m = series[n - 1];
              const discarded = !m && (winsA >= 2 || winsB >= 2);
              return (
                <li
                  key={n}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-sm font-bold ${
                    m
                      ? "border-border bg-secondary/30"
                      : discarded
                        ? "border-dashed border-border bg-transparent opacity-50"
                        : "border-dashed border-border bg-transparent"
                  }`}
                >
                  <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                    Partida 0{n}
                  </span>
                  {m ? (
                    <>
                      <span className="timer-digits ml-auto text-muted-foreground">
                        {m.aTotal} × {m.bTotal}
                      </span>
                      <span className="text-success">
                        {m.winner === "empate" ? "Empate" : m.winner}
                      </span>
                    </>
                  ) : (
                    <span className="ml-auto text-muted-foreground">
                      {discarded ? "Descartada" : "Pendente"}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          {seriesChampion && (
            <p className="mt-3 rounded-xl bg-success px-4 py-3 text-center text-lg font-black uppercase text-success-foreground">
              Campeão da série: {seriesChampion}
            </p>
          )}
          {!seriesChampion && series.length >= 3 && (
            <p className="mt-3 text-center text-sm font-bold uppercase text-muted-foreground">
              Série encerrada sem 2 vitórias
            </p>
          )}

          <BigButton tone="neutral" className="mt-3 w-full" onClick={newSeries}>
            Nova Série
          </BigButton>
        </Card>



        {/* 3b. Histórico de partidas */}
        <Card title="Histórico de Partidas" accent="purple">
          {matches.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground">
              Nenhuma partida registrada ainda.
            </p>
          ) : (
            <ul className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {matches.map((m) => (
                <li key={m.id} className="rounded-xl border border-border bg-secondary/30 p-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    <span>Rodada {m.round} · Partida 0{m.game}</span>
                    <span className="ml-auto timer-digits">{m.time}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm font-bold">
                    <span className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full border border-border"
                        style={{ backgroundColor: m.aColor }}
                      />
                      {m.aName}: {m.aTotal}
                    </span>
                    <span className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full border border-border"
                        style={{ backgroundColor: m.bColor }}
                      />
                      {m.bName}: {m.bTotal}
                    </span>
                  </div>
                  <p className="mt-2 text-center text-base font-black uppercase text-success">
                    {m.winner === "empate" ? "Empate" : `Vencedor: ${m.winner}`}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {matches.length > 0 && (
            <BigButton tone="neutral" className="mt-3 w-full" onClick={() => setMatches([])}>
              Limpar Histórico
            </BigButton>
          )}
        </Card>


        {/* 4. Sorteio de mesa */}
        <Card title="Sorteio de Mesa (Regra 6.12)" accent="orange">
          <BigButton tone="info" size="lg" className="w-full" onClick={generateDraw}>
            Gerar Sorteio da Partida
          </BigButton>

          {current ? (
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {current.oranges.map((pos, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-3"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange text-base font-black text-orange-foreground">
                      {i + 1}
                    </span>
                    <span className="text-xl font-black uppercase">Laranja {i + 1}</span>
                    <span className="ml-auto text-2xl font-black text-primary">{pos}</span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {current.purpleLine.map((pos, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-3"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-purple text-base font-black text-purple-foreground">
                      {i + 1}
                    </span>
                    <span className="text-xl font-black uppercase">Roxa {i + 1}</span>
                    <span className="ml-auto text-2xl font-black text-purple">{pos}</span>
                  </div>
                ))}
              </div>
              <p className="text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Gerado às {current.time}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Nenhum sorteio gerado ainda.
            </p>
          )}

          <h3 className="mt-5 text-sm font-bold uppercase tracking-widest text-muted-foreground">
            Histórico de Configurações
          </h3>
          <ul className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">
            {history.length === 0 && (
              <li className="text-sm text-muted-foreground">Sem sorteios anteriores.</li>
            )}
            {history.map((d, i) => (
              <li
                key={i}
                className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2 text-sm"
              >
                <span className="timer-digits font-bold text-muted-foreground">{d.time}</span>
                <span className="font-bold text-primary">L: {d.oranges.join(" ")}</span>
                <span className="ml-auto font-bold text-purple">R: {d.purpleLine.join(" ")}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </main>
  );
}
