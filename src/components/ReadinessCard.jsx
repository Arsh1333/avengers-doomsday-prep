import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { track } from "@vercel/analytics";
import { Download, Share2, Check, X, ShieldCheck } from "lucide-react";
import { formatRuntime, getClearanceRank } from "../utils/planner";
import AvengersEmblem from "./AvengersEmblem";

export default function ReadinessCard({
  plan,
  countdown,
  releaseDate,
  watchedCount,
  totalCount,
  shareUrl,
  onClose,
}) {
  const cardRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const clearance = getClearanceRank(plan.readinessScore);
  const releaseLabel = releaseDate === "2026-12-17" ? "Dec 17" : "Dec 18";
  const timerBadge = countdown.isReleased
    ? "NOW IN THEATERS"
    : `${countdown.days}d ${String(countdown.hours).padStart(2, "0")}h ${String(countdown.minutes).padStart(2, "0")}m left`;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement("a");
      link.download = `avengers-doomsday-readiness-${plan.readinessScore}.png`;
      link.href = dataUrl;
      link.click();
      track("card_downloaded", { score: plan.readinessScore });
    } catch (err) {
      console.error("Failed to generate image:", err);
    } finally {
      setDownloading(false);
    }
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    track("plan_link_copied", { score: plan.readinessScore });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-md space-y-4 overflow-y-auto pb-2">
        <div className="flex items-center justify-between text-slate-300">
          <span className="font-mono-hud text-xs font-semibold tracking-wider uppercase">
            Avengers Initiative // Readiness Dossier
          </span>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Exportable Card */}
        <div
          ref={cardRef}
          className="relative overflow-hidden rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-[#070b14] via-[#081c1a] to-[#060913] p-6 text-white shadow-2xl"
        >
          <div className="mb-5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <AvengersEmblem className="h-8 w-8 shrink-0" />
              <div>
                <p className="font-mono-hud text-[10px] font-bold tracking-[0.2em] text-emerald-300 uppercase">
                  Avengers: Doomsday
                </p>
                <p className="text-[11px] text-slate-400">Earth-616 Briefing</p>
              </div>
            </div>
            <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 font-mono-hud text-[11px] font-semibold text-sky-300">
              {timerBadge}
            </span>
          </div>

          <div className="mb-5">
            <div className="mb-1 flex items-center justify-between">
              <p className="font-mono-hud text-[11px] tracking-wider text-slate-400 uppercase">
                Mission Readiness
              </p>
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 font-mono-hud text-[10px] font-bold text-emerald-300 uppercase">
                <ShieldCheck className="h-3 w-3" />
                {clearance.code} • {clearance.label}
              </span>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono-hud text-6xl font-extrabold tracking-tight text-emerald-400">
                {plan.readinessScore}%
              </span>
              <span className="text-sm text-slate-400">
                ({watchedCount}/{totalCount} dossiers)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/45 p-4">
            <div>
              <p className="font-mono-hud text-[10px] tracking-wider text-slate-400 uppercase">
                Watch Queue
              </p>
              <p className="text-lg font-bold text-white">
                {plan.watchQueue.length} titles
              </p>
              <p className="text-xs text-emerald-400">
                {formatRuntime(plan.queueMins)}
              </p>
            </div>
            <div>
              <p className="font-mono-hud text-[10px] tracking-wider text-slate-400 uppercase">
                Skip &amp; Read Intel
              </p>
              <p className="text-lg font-bold text-white">
                {plan.skipAndRead.length} titles
              </p>
              <p className="text-xs text-slate-400">30-sec briefings</p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs text-slate-400">
            <span className="font-mono-hud text-[11px] uppercase">
              Avengers Prep Protocol
            </span>
            <span>Ready for {releaseLabel}?</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Exporting..." : "Download Pass"}
          </button>
          <button
            onClick={handleCopyLink}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.98]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                Link Copied!
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                Copy Plan URL
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
