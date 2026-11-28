import { useEffect, useRef, useState } from "react";
import AvengersEmblem from "./AvengersEmblem";

export default function IntroSplash({ onComplete }) {
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    };

    const fadeTimer = setTimeout(() => setExiting(true), 1250);
    const doneTimer = setTimeout(finish, 1650);

    const handleKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        setExiting(true);
        setTimeout(finish, 220);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (completedRef.current) return;
    setExiting(true);
    setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    }, 220);
  };

  return (
    <div
      onClick={handleSkip}
      role="status"
      aria-label="Initializing Avengers: Doomsday Prep"
      className={`avengers-backdrop fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center px-6 transition-all duration-300 ease-out ${
        exiting ? "pointer-events-none scale-[1.03] opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative flex flex-col items-center text-center">
        {/* Expanding Stark/Doom Energy Ring */}
        <div className="relative mb-6 flex items-center justify-center">
          <div className="animate-intro-ring pointer-events-none absolute h-24 w-24 rounded-full border border-emerald-400/50" />
          <div className="pointer-events-none absolute h-28 w-28 rounded-full bg-emerald-500/20 blur-2xl" />
          <div className="animate-intro-emblem relative">
            <AvengersEmblem animate className="h-20 w-20 sm:h-24 sm:w-24" />
          </div>
        </div>

        <p className="animate-hud-enter font-mono-hud text-[11px] font-bold tracking-[0.26em] text-sky-300 uppercase">
          Earth-616 // Incursion Detected
        </p>

        <h2 className="animate-hud-enter mt-2 font-display text-3xl font-bold tracking-wider text-white uppercase sm:text-4xl">
          Avengers:{" "}
          <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
            Doomsday
          </span>
        </h2>

        {/* Boot Progress Bar */}
        <div className="mt-5 h-1.5 w-52 overflow-hidden rounded-full border border-slate-800 bg-slate-900/90 sm:w-64">
          <div className="animate-intro-bar h-full w-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400 shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
        </div>

        <p className="mt-3 font-mono-hud text-[10px] tracking-[0.2em] text-slate-400 uppercase">
          Syncing Watch Protocol • Tap to Skip
        </p>
      </div>
    </div>
  );
}

