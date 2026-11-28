import { useMemo, useRef, useState } from "react";
import { toPng, toBlob } from "html-to-image";
import { track } from "@vercel/analytics";
import {
  Download,
  Share2,
  Check,
  X,
  Smartphone,
  Square,
  Copy,
  Send,
  Shield,
} from "lucide-react";
import { TITLES } from "../data/titles";
import { formatRuntime } from "../utils/planner";
import AvengersEmblem from "./AvengersEmblem";

const SQUAD_THEMES = [
  {
    id: "avengers",
    label: "Avengers",
    universe: "EARTH-616",
    division: "AVENGERS INITIATIVE",
    code: "616",
    bgGradient: "from-[#060b16] via-[#071f1d] to-[#04070e]",
    glowColor: "rgba(16, 185, 129, 0.22)",
    accentText: "text-sky-300",
    pillStyle: "border-sky-400/35 bg-sky-500/15 text-sky-200",
  },
  {
    id: "doom",
    label: "Doom",
    universe: "LATVERIA // 616",
    division: "DOOMSDAY PROTOCOL",
    code: "DM1",
    bgGradient: "from-[#040907] via-[#06291e] to-[#020504]",
    glowColor: "rgba(52, 211, 153, 0.26)",
    accentText: "text-emerald-300",
    pillStyle: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
  },
  {
    id: "xmen",
    label: "X-Men",
    universe: "EARTH-10005",
    division: "X-FACTOR DIVISION",
    code: "10K",
    bgGradient: "from-[#0c0a06] via-[#261c07] to-[#060503]",
    glowColor: "rgba(245, 158, 11, 0.22)",
    accentText: "text-amber-300",
    pillStyle: "border-amber-400/40 bg-amber-500/15 text-amber-200",
  },
  {
    id: "f4",
    label: "Fantastic 4",
    universe: "EARTH-828",
    division: "FIRST STEPS UNIT",
    code: "828",
    bgGradient: "from-[#060916] via-[#0b1b3a] to-[#04060d]",
    glowColor: "rgba(99, 102, 241, 0.24)",
    accentText: "text-indigo-300",
    pillStyle: "border-indigo-400/40 bg-indigo-500/15 text-indigo-200",
  },
  {
    id: "tva",
    label: "TVA",
    universe: "END OF TIME",
    division: "TIMELINE MONITOR",
    code: "TVA",
    bgGradient: "from-[#0b0906] via-[#1c1a0a] to-[#050608]",
    glowColor: "rgba(251, 191, 36, 0.2)",
    accentText: "text-amber-300",
    pillStyle: "border-amber-400/35 bg-amber-500/15 text-amber-200",
  },
];

const FACTION_META = [
  { key: "Avengers", short: "616 AVENGERS", color: "bg-sky-400" },
  { key: "Multiverse", short: "TVA / MULTI", color: "bg-emerald-400" },
  { key: "X-Men", short: "X-MEN", color: "bg-amber-400" },
  { key: "Fantastic Four", short: "FIRST 4", color: "bg-indigo-400" },
];

function getRoastRank(score) {
  if (score <= 30) {
    return {
      rank: "BLIPPED",
      roast: "Walking into the theater blind. Doom cooks you in 4 minutes.",
      accent: "text-rose-400",
      border: "border-rose-500/45",
      badgeBg: "bg-rose-500/15 text-rose-300 border-rose-500/35",
    };
  }
  if (score <= 65) {
    return {
      rank: "TVA INTERN",
      roast: "You know the basics, but the multiverse is about to humble you.",
      accent: "text-amber-400",
      border: "border-amber-500/45",
      badgeBg: "bg-amber-500/15 text-amber-300 border-amber-500/35",
    };
  }
  if (score < 100) {
    return {
      rank: "AVENGER-LEVEL",
      roast: "Almost locked in. Finish your queue before opening night.",
      accent: "text-emerald-400",
      border: "border-emerald-500/45",
      badgeBg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
    };
  }
  return {
    rank: "DOCTOR DOOM'S EQUAL",
    roast: "Zero homework left. You could brief the TVA yourself.",
    accent: "text-emerald-300",
    border: "border-emerald-400/65",
    badgeBg: "bg-emerald-400/20 text-emerald-200 border-emerald-400/45",
  };
}

export default function ReadinessCard({
  plan,
  releaseDate = "2026-12-17",
  watchedCount,
  totalCount,
  shareUrl,
  onClose,
}) {
  const cardRef = useRef(null);
  const [name, setName] = useState("");
  const [squadId, setSquadId] = useState("avengers");
  const [format, setFormat] = useState("post"); // "post" | "story"
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const displayName = name.trim() ? name.trim().toUpperCase() : "AVENGER";
  const rankInfo = getRoastRank(plan.readinessScore);
  const squad =
    SQUAD_THEMES.find((s) => s.id === squadId) || SQUAD_THEMES[0];
  const releaseLabel = releaseDate === "2026-12-18" ? "DEC 18" : "DEC 17";
  const releaseProse = releaseDate === "2026-12-18" ? "Dec 18" : "Dec 17";
  const siteHost =
    typeof window !== "undefined" && !window.location.host.includes("localhost")
      ? window.location.host
      : "avengers-doomsday-prep.vercel.app";

  const factionStats = useMemo(() => {
    const unwatchedIds = new Set([
      ...plan.watchQueue.map((t) => t.id),
      ...plan.skipAndRead.map((t) => t.id),
    ]);

    return FACTION_META.map((meta) => {
      const group = TITLES.filter((t) => t.faction === meta.key);
      const cleared = group.filter((t) => !unwatchedIds.has(t.id)).length;
      return {
        ...meta,
        cleared,
        total: group.length,
      };
    });
  }, [plan.watchQueue, plan.skipAndRead]);

  const nextMission = plan.watchQueue[0]?.title || null;
  const dossierId = `${squad.code}-${String(watchedCount).padStart(
    2,
    "0"
  )}-${String(plan.readinessScore).padStart(3, "0")}`;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement("a");
      link.download = `doomsday-${format}-${plan.readinessScore}.png`;
      link.href = dataUrl;
      link.click();
      track("card_downloaded", {
        format,
        squad: squad.id,
        score: plan.readinessScore,
      });
    } catch (err) {
      console.error("Failed to export card:", err);
    } finally {
      setBusy(false);
    }
  };

  const handleNativeShare = async () => {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const blob = await toBlob(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      if (!blob) throw new Error("Blob generation failed");

      const file = new File([blob], "doomsday-readiness.png", {
        type: "image/png",
      });

      const shareText = `${displayName} (${squad.universe}) is ${plan.readinessScore}% ready for Avengers: Doomsday — Status: ${rankInfo.rank}. Check yours & compare queues:`;

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Avengers: Doomsday Readiness Dossier",
          text: shareText,
          url: shareUrl,
        });
        track("card_shared_native", {
          format,
          squad: squad.id,
          score: plan.readinessScore,
        });
      } else {
        await handleDownload();
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Share failed:", err);
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePostOnX = () => {
    const homeworkText =
      plan.queueMins > 0
        ? `${formatRuntime(plan.queueMins)} of homework left`
        : "Zero homework left";

    const tweet = `${displayName} (${squad.universe}) will return in Avengers: Doomsday.\n\nReadiness: ${plan.readinessScore}% (${rankInfo.rank})\n${homeworkText} before ${releaseProse}.\n\nCheck your score & compare watchlists:`;
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      tweet
    )}&url=${encodeURIComponent(shareUrl)}`;

    track("card_posted_x", { squad: squad.id, score: plan.readinessScore });
    window.open(xUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    track("plan_link_copied", { score: plan.readinessScore });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-3 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="animate-modal-pop max-h-[92dvh] w-full max-w-md space-y-3.5 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 sm:p-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono-hud text-xs font-bold tracking-wider text-emerald-300 uppercase">
              Avengers Dossier Pass
            </span>
            <p className="text-[11px] text-slate-400">
              Personalize your Marvel card before sharing
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Name Input + Format Toggle */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            maxLength={22}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your hero name or @handle"
            className="min-h-[42px] flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />

          <div className="inline-flex shrink-0 rounded-xl border border-slate-800 bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setFormat("post")}
              className={`inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:flex-initial ${
                format === "post"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Square className="h-3.5 w-3.5" />
              Post
            </button>
            <button
              type="button"
              onClick={() => setFormat("story")}
              className={`inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:flex-initial ${
                format === "story"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              9:16 Story
            </button>
          </div>
        </div>

        {/* Allegiance / Universe Selector */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          {SQUAD_THEMES.map((item) => {
            const active = item.id === squadId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSquadId(item.id)}
                className={`min-h-[32px] shrink-0 rounded-full border px-3 py-1 font-mono-hud text-[11px] font-semibold transition ${
                  active
                    ? item.pillStyle
                    : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Exportable Marvel Dossier Card */}
        <div className="flex justify-center">
          <div
            ref={cardRef}
            style={{
              backgroundImage: `radial-gradient(circle at 50% 24%, ${squad.glowColor}, transparent 68%)`,
            }}
            className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border ${rankInfo.border} bg-gradient-to-b ${squad.bgGradient} p-5 text-white shadow-2xl ${
              format === "story"
                ? "aspect-[9/16] max-w-[300px]"
                : "min-h-[390px]"
            }`}
          >
            {/* Subtle Tactical Watermark Emblem */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06]">
              <AvengersEmblem className="h-64 w-64" />
            </div>

            {/* Corner Reticle Ticks */}
            <span className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t-2 border-l-2 border-emerald-400/50" />
            <span className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 border-t-2 border-r-2 border-sky-400/50" />
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b-2 border-l-2 border-emerald-400/50" />
            <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b-2 border-r-2 border-sky-400/50" />

            {/* Top Marvel Studio / Dossier Strip */}
            <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <AvengersEmblem className="h-7 w-7 shrink-0" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="bg-red-600 px-1.5 py-0.5 text-[9px] font-black tracking-[0.12em] text-white uppercase">
                      MARVEL
                    </span>
                    <span className="font-mono-hud text-[9px] font-bold tracking-[0.14em] text-slate-300 uppercase">
                      {squad.universe}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono-hud text-[9px] tracking-[0.12em] text-slate-400 uppercase">
                    {squad.division} • #{dossierId}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-hud text-[9px] font-bold tracking-wider uppercase ${rankInfo.badgeBg}`}
              >
                <Shield className="h-2.5 w-2.5" />
                {rankInfo.rank}
              </span>
            </div>

            {/* Center Post-Credits Reveal */}
            <div className="relative z-10 my-auto py-3 text-center">
              <p
                className={`font-mono-hud text-[10px] font-bold tracking-[0.26em] uppercase ${squad.accentText}`}
              >
                T-MINUS {plan.daysLeft} DAYS TO INCURSION
              </p>

              <p className="mt-2 font-display text-2xl font-bold tracking-[0.14em] text-white uppercase sm:text-[28px]">
                {displayName}
              </p>
              <p className="mt-0.5 font-mono-hud text-[10px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
                WILL RETURN IN
              </p>
              <p className="mt-1 font-display text-[26px] leading-none font-bold tracking-wider text-emerald-400 uppercase sm:text-3xl">
                AVENGERS: DOOMSDAY
              </p>

              {/* Score Pill */}
              <div className="mt-4 inline-flex items-baseline gap-2.5 rounded-2xl border border-white/15 bg-black/55 px-5 py-2">
                <span className={`font-mono-hud text-4xl font-black ${rankInfo.accent}`}>
                  {plan.readinessScore}%
                </span>
                <span className="font-mono-hud text-[11px] font-semibold text-slate-300">
                  READY ({watchedCount}/{totalCount})
                </span>
              </div>

              <p className="mx-auto mt-2.5 max-w-[270px] text-xs leading-relaxed text-slate-300">
                &ldquo;{rankInfo.roast}&rdquo;
              </p>
            </div>

            {/* Personalized Reality Breakdown + Queue Stats + Footer */}
            <div className="relative z-10 space-y-2.5">
              {/* 4 Colliding Realities Progress */}
              <div className="grid grid-cols-4 gap-1.5 rounded-xl border border-white/10 bg-black/45 p-2 text-center">
                {factionStats.map((stat) => (
                  <div key={stat.key}>
                    <div className="flex items-center justify-center gap-1">
                      <span className={`h-1.5 w-1.5 rounded-full ${stat.color}`} />
                      <span className="font-mono-hud text-[8px] font-bold text-slate-400">
                        {stat.short}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono-hud text-[11px] font-bold text-white">
                      {stat.cleared}/{stat.total}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/55 px-3 py-2 text-center">
                <div>
                  <p className="font-mono-hud text-[9px] tracking-wider text-slate-400 uppercase">
                    Watch Queue
                  </p>
                  <p className="text-xs font-bold text-white">
                    {plan.watchQueue.length} left ({formatRuntime(plan.queueMins)})
                  </p>
                </div>
                <div className="border-l border-white/10 pl-2">
                  <p className="font-mono-hud text-[9px] tracking-wider text-slate-400 uppercase">
                    {nextMission ? "Next Mission" : "Skip & Read"}
                  </p>
                  <p className="truncate text-xs font-bold text-emerald-300">
                    {nextMission || `${plan.skipAndRead.length} recaps`}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5 font-mono-hud text-[10px] font-medium tracking-wider text-slate-400">
                <span>{siteHost}</span>
                <span>{releaseLabel} • 2026</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={handleNativeShare}
            disabled={busy}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3.5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
          >
            <Share2 className="h-4 w-4" />
            {busy ? "Generating..." : "Share Image"}
          </button>

          <button
            onClick={handlePostOnX}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 active:scale-[0.98]"
          >
            <Send className="h-4 w-4" />
            Post on X
          </button>

          <button
            onClick={handleDownload}
            disabled={busy}
            className="flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" />
            Save PNG
          </button>

          <button
            onClick={handleCopyLink}
            className="flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied URL!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Compare Link
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
