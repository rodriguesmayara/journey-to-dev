import { useCallback, useEffect, useRef, useState } from "react";
import { Hand, Minus, Play, Plus, RotateCcw, Square, Timer, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type TimeSignature = "2/4" | "3/4" | "4/4" | "6/8";

const SIGNATURES: Record<TimeSignature, number> = {
  "2/4": 2,
  "3/4": 3,
  "4/4": 4,
  "6/8": 6,
};

const TEMPO_PRESETS = [
  { label: "Lento", bpm: 60 },
  { label: "Moderado", bpm: 90 },
  { label: "Andante", bpm: 110 },
  { label: "Rápido", bpm: 135 },
];

export function MetronomeTool() {
  const [bpm, setBpm] = useState(80);
  const [signature, setSignature] = useState<TimeSignature>("4/4");
  const [playing, setPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState<number>(0);
  const [practiceSeconds, setPracticeSeconds] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerIdRef = useRef<number | null>(null);
  const nextNoteTimeRef = useRef(0);
  const beatIndexRef = useRef(0);
  const bpmRef = useRef(bpm);
  const beatsPerBarRef = useRef(SIGNATURES[signature]);
  const tapTimesRef = useRef<number[]>([]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    beatsPerBarRef.current = SIGNATURES[signature];
    beatIndexRef.current = 0;
    setCurrentBeat(0);
  }, [signature]);

  const clampBpm = (value: number) => Math.min(220, Math.max(40, Math.round(value)));

  const scheduleClick = useCallback((time: number, isAccent: boolean) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isAccent ? 1046.5 : 783.99, time);

    gain.gain.setValueAtTime(isAccent ? 0.35 : 0.2, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.06);
  }, []);

  useEffect(() => {
    if (!playing) {
      if (timerIdRef.current !== null) {
        window.clearInterval(timerIdRef.current);
        timerIdRef.current = null;
      }
      setCurrentBeat(0);
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    beatIndexRef.current = 0;
    nextNoteTimeRef.current = ctx.currentTime + 0.05;

    const scheduler = () => {
      const lookahead = 0.1;
      while (nextNoteTimeRef.current < ctx.currentTime + lookahead) {
        const beat = beatIndexRef.current % beatsPerBarRef.current;
        const isAccent = beat === 0;
        scheduleClick(nextNoteTimeRef.current, isAccent);

        const delayMs = Math.max(0, (nextNoteTimeRef.current - ctx.currentTime) * 1000);
        const visualBeat = beat + 1;
        window.setTimeout(() => {
          setCurrentBeat(visualBeat);
        }, delayMs);

        const secondsPerBeat = 60 / bpmRef.current;
        nextNoteTimeRef.current += secondsPerBeat;
        beatIndexRef.current += 1;
      }
    };

    timerIdRef.current = window.setInterval(scheduler, 25);

    return () => {
      if (timerIdRef.current !== null) {
        window.clearInterval(timerIdRef.current);
        timerIdRef.current = null;
      }
    };
  }, [playing, scheduleClick]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setPracticeSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    return () => {
      if (timerIdRef.current !== null) {
        window.clearInterval(timerIdRef.current);
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  function handleTapTempo() {
    const now = performance.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    tapTimesRef.current = recent.slice(-5);

    if (recent.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < recent.length; i += 1) {
        const prev = recent[i - 1];
        const curr = recent[i];
        if (prev !== undefined && curr !== undefined) {
          intervals.push(curr - prev);
        }
      }
      if (intervals.length > 0) {
        const avgMs = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        if (avgMs > 0) {
          setBpm(clampBpm(60000 / avgMs));
        }
      }
    }
  }

  const beatsCount = SIGNATURES[signature];
  const mins = String(Math.floor(practiceSeconds / 60)).padStart(2, "0");
  const secs = String(practiceSeconds % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">Metrônomo de estudo</h2>
        <p className="text-sm text-muted-foreground">
          Ajuste o andamento (BPM), escolha o compasso e acompanhe o tempo da sua prática.
        </p>
      </div>

      <div className="rounded-2xl border border-accent/35 bg-gradient-to-br from-card via-card to-accent/10 p-5 shadow-[var(--shadow-sm)] sm:p-6">
        {/* Indicador visual de batidas */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {Array.from({ length: beatsCount }).map((_, idx) => {
              const beatNumber = idx + 1;
              const active = playing && currentBeat === beatNumber;
              return (
                <div
                  key={beatNumber}
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full border text-sm font-bold transition-all duration-75",
                    active && beatNumber === 1
                      ? "scale-110 border-accent bg-accent text-accent-foreground shadow-md"
                      : active
                        ? "scale-105 border-accent/70 bg-accent/25 text-foreground"
                        : "border-border bg-background/70 text-muted-foreground",
                  )}
                >
                  {beatNumber}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1.5 text-xs font-medium">
            <Timer className="size-3.5 text-accent" />
            <span className="tnum">Prática: {mins}:{secs}</span>
            {practiceSeconds > 0 && (
              <button
                type="button"
                onClick={() => setPracticeSeconds(0)}
                aria-label="Zerar tempo de prática"
                className="ml-1 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3" />
              </button>
            )}
          </div>
        </div>

        {/* Display central de BPM */}
        <div className="mt-6 flex flex-col items-center text-center">
          <div className="flex items-baseline gap-2">
            <span className="tnum font-display text-6xl font-bold tracking-tight sm:text-7xl">
              {bpm}
            </span>
            <span className="text-sm font-semibold uppercase tracking-widest text-accent">
              BPM
            </span>
          </div>

          <div className="mt-4 flex w-full max-w-md items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setBpm((v) => clampBpm(v - 5))}
              aria-label="Diminuir 5 BPM"
            >
              <span className="text-xs font-bold">-5</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setBpm((v) => clampBpm(v - 1))}
              aria-label="Diminuir 1 BPM"
            >
              <Minus className="size-4" />
            </Button>
            <input
              type="range"
              min={40}
              max={220}
              value={bpm}
              onChange={(e) => setBpm(clampBpm(Number(e.target.value)))}
              aria-label="Ajustar BPM"
              className="h-2 w-full cursor-pointer accent-accent"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setBpm((v) => clampBpm(v + 1))}
              aria-label="Aumentar 1 BPM"
            >
              <Plus className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setBpm((v) => clampBpm(v + 5))}
              aria-label="Aumentar 5 BPM"
            >
              <span className="text-xs font-bold">+5</span>
            </Button>
          </div>

          {/* Botões principais */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              size="lg"
              onClick={() => setPlaying((p) => !p)}
              className="min-w-40 rounded-full"
            >
              {playing ? (
                <>
                  <Square className="size-4" />
                  Parar
                </>
              ) : (
                <>
                  <Play className="size-4" />
                  Iniciar
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={handleTapTempo}
              className="rounded-full"
            >
              <Hand className="size-4" />
              Marcar tempo (Tap)
            </Button>
          </div>
        </div>

        {/* Compasso e atalhos rápidos */}
        <div className="mt-6 grid gap-4 border-t border-border/60 pt-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Volume2 className="size-3.5 text-accent" />
              Compasso
            </p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(SIGNATURES) as TimeSignature[]).map((sig) => (
                <Button
                  key={sig}
                  type="button"
                  size="sm"
                  variant={signature === sig ? "default" : "outline"}
                  onClick={() => setSignature(sig)}
                >
                  {sig}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Andamentos rápidos
            </p>
            <div className="flex flex-wrap gap-2">
              {TEMPO_PRESETS.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  size="sm"
                  variant={bpm === preset.bpm ? "secondary" : "outline"}
                  onClick={() => setBpm(preset.bpm)}
                >
                  {preset.label} ({preset.bpm})
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
