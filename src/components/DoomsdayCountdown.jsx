import { Radio, ShieldAlert } from "lucide-react";

function pad(n) {
  return String(n).padStart(2, "0");
}

export default function DoomsdayCountdown({
  countdown,
  releaseDate,
  daysLeft,
}) {
  const targetLabel =
    releaseDate === "2026-12-17"
      ? "DEC 17 • INDIA"
      : "DEC 18 • GLOBAL";

  const units = [
    { label: "DAYS", value: pad(countdown.days), accent: "text-white" },
    { label: "HRS", value: pad(countdown.hours), accent: "text-sky-300" },
    { label: "MIN", value: pad(countdown.minutes), accent: "text-sky-300" },
    {
      label: "SEC",
      value: pad(countdown.seconds),
      accent: "text-emerald-400",
    },
  ];

  return (
    <section
      aria-label="Live countdown to Avengers: Doomsday"
      className="hud-panel relative overflow-hidden rounded-2xl p-4 sm:p-5"
    >
      {/* Top tactical scanline accent */}
      <div className="animate-hud-pulse-glow pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent" />

      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
          <span className="font-mono-hud text-[11px] font-bold tracking-[0.16em] text-emerald-300 uppercase">
            Live Countdown
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/20 bg-sky-500/10 px-2 py-0.5 font-mono-hud text-[10px] font-semibold tracking-wider text-sky-300 uppercase">
          <Radio className="h-3 w-3 text-sky-400" />
          {targetLabel}
        </div>
      </div>

      {countdown.isReleased ? (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-5 text-center">
          <ShieldAlert className="h-6 w-6 text-emerald-400" />
          <div>
            <p className="font-display text-lg font-bold tracking-wider text-white uppercase">
              Incursion Active — Now In Theaters
            </p>
            <p className="text-xs text-emerald-300">
              Showtime window is open. Suit up!
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-2">
            {units.map((unit) => (
              <div
                key={unit.label}
                className={`relative overflow-hidden rounded-xl border bg-slate-950/75 px-1.5 py-3 text-center shadow-inner transition-colors ${
                  unit.label === "SEC"
                    ? "border-emerald-400/30 shadow-[0_0_18px_-6px_rgba(16,185,129,0.4)]"
                    : "border-slate-700/60"
                }`}
              >
                {/* Corner HUD ticks */}
                <span className="pointer-events-none absolute top-1.5 left-1.5 h-1.5 w-1.5 border-t border-l border-emerald-400/50" />
                <span className="pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 border-t border-r border-sky-400/50" />

                <div
                  className={`font-mono-hud text-2xl font-extrabold tracking-tight tabular-nums sm:text-[26px] ${unit.accent}`}
                >
                  {unit.value}
                </div>
                <div className="mt-0.5 font-mono-hud text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-xs text-slate-400">
            <span className="font-mono-hud text-[11px] text-slate-300">
              {countdown.days}d {pad(countdown.hours)}h {pad(countdown.minutes)}m{" "}
              {pad(countdown.seconds)}s left
            </span>
            <span className="text-[11px] text-slate-400">
              <strong className="font-semibold text-emerald-300">
                {daysLeft} {daysLeft === 1 ? "day" : "days"}
              </strong>{" "}
              for pacing
            </span>
          </div>
        </>
      )}
    </section>
  );
}

