import { useRef, useState } from "react";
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
} from "lucide-react";
import { formatRuntime } from "../utils/planner";
import AvengersEmblem from "./AvengersEmblem";

function getRoastRank(score) {
  if (score <= 30) {
    return {
      rank: "BLIPPED",
      roast: "Walking into the theater blind. Doom cooks you in 4 minutes.",
      accent: "text-rose-400",
      border: "border-rose-500/40",
      badgeBg: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    };
  }
  if (score <= 65) {
    return {
      rank: "TVA INTERN",
      roast: "You know the basics, but the multiverse is about to humble you.",
      accent: "text-amber-400",
      border: "border-amber-500/40",
      badgeBg: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    };
  }
  if (score < 100) {
    return {
      rank: "AVENGER-LEVEL",
      roast: "Almost locked in. Finish your queue before opening night.",
      accent: "text-emerald-400",
      border: "border-emerald-500/40",
      badgeBg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    };
  }
  return {
    rank: "DOCTOR DOOM'S EQUAL",
    roast: "Zero homework left. You could brief the TVA yourself.",
    accent: "text-emerald-300",
    border: "border-emerald-400/60",
    badgeBg: "bg-emerald-400/20 text-emerald-200 border-emerald-400/40",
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
  const [format, setFormat] = useState("post"); // "post" | "story"
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const displayName = name.trim() ? name.trim().toUpperCase() : "YOU";
  const rankInfo = getRoastRank(plan.readinessScore);
  const releaseLabel = releaseDate === "2026-12-18" ? "DEC 18" : "DEC 17";
  const releaseProse = releaseDate === "2026-12-18" ? "Dec 18" : "Dec 17";
  const siteHost =
    typeof window !== "undefined" && !window.location.host.includes("localhost")
      ? window.location.host
      : "beforedoomsday.vercel.app";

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
      track("card_downloaded", { format, score: plan.readinessScore });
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

      const shareText = `I'm ${plan.readinessScore}% ready for Avengers: Doomsday (Status: ${rankInfo.rank}). Check yours & compare queues:`;

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Avengers: Doomsday Readiness",
          text: shareText,
          url: shareUrl,
        });
        track("card_shared_native", { format, score: plan.readinessScore });
      } else {
        // Fallback to standard PNG download on desktop browsers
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

    const tweet = `${displayName} will return in Avengers: Doomsday.\n\nReadiness: ${plan.readinessScore}% (${rankInfo.rank})\n${homeworkText} before ${releaseProse}.\n\nCheck your score & compare watchlists:`;
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      tweet
    )}&url=${encodeURIComponent(shareUrl)}`;

    track("card_posted_x", { score: plan.readinessScore });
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
      <div className="max-h-[92dvh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 sm:p-5">
        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white">
            Create Your Doomsday Card
          </span>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Name Input + Format Toggle */}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            maxLength={24}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name or @handle (optional)"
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

        {/* Exportable Card */}
        <div className="flex justify-center">
          <div
            ref={cardRef}
            className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border ${rankInfo.border} bg-gradient-to-b from-slate-950 via-emerald-950/35 to-black p-6 text-white shadow-2xl ${
              format === "story"
                ? "aspect-[9/16] max-w-[300px]"
                : "min-h-[340px]"
            }`}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-2 text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase">
              <span className="inline-flex items-center gap-1.5">
                <AvengersEmblem className="h-4 w-4 shrink-0" />
                T-MINUS {plan.daysLeft} DAYS
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 ${rankInfo.badgeBg}`}
              >
                {rankInfo.rank}
              </span>
            </div>

            {/* Center Meme Reveal */}
            <div className="my-auto py-5 text-center">
              <p className="text-xl font-black tracking-[0.14em] text-white uppercase sm:text-2xl">
                {displayName}
              </p>
              <p className="mt-1 text-xs font-semibold tracking-[0.22em] text-slate-400 uppercase">
                WILL RETURN IN
              </p>
              <p className="mt-1.5 text-2xl font-black tracking-tight text-emerald-400 uppercase sm:text-3xl">
                AVENGERS: DOOMSDAY
              </p>

              {/* Score Pill */}
              <div className="mt-5 inline-flex items-baseline gap-2 rounded-2xl border border-white/10 bg-black/50 px-5 py-2.5">
                <span className={`text-4xl font-black ${rankInfo.accent}`}>
                  {plan.readinessScore}%
                </span>
                <span className="text-xs font-medium text-slate-400">
                  READY ({watchedCount}/{totalCount})
                </span>
              </div>

              <p className="mx-auto mt-3 max-w-[260px] text-xs leading-relaxed text-slate-300">
                &ldquo;{rankInfo.roast}&rdquo;
              </p>
            </div>

            {/* Stats + Watermark Footer */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/50 p-3 text-center">
                <div>
                  <p className="text-[10px] tracking-wider text-slate-400 uppercase">
                    Watch Queue
                  </p>
                  <p className="text-sm font-bold text-white">
                    {plan.watchQueue.length} titles (
                    {formatRuntime(plan.queueMins)})
                  </p>
                </div>
                <div className="border-l border-white/10">
                  <p className="text-[10px] tracking-wider text-slate-400 uppercase">
                    Skip &amp; Read
                  </p>
                  <p className="text-sm font-bold text-white">
                    {plan.skipAndRead.length} recaps
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] font-medium tracking-wider text-slate-500">
                <span>{siteHost}</span>
                <span>{releaseLabel}</span>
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
