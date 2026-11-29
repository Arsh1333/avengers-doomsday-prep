import { useState } from "react";
import { X, Play, ExternalLink, ArrowRight } from "lucide-react";

const TRAILERS = [
  {
    id: "final",
    label: "Final Trailer",
    videoId: "Wb8Tq_HD4E8",
    url: "https://www.youtube.com/watch?v=Wb8Tq_HD4E8",
  },
  {
    id: "official",
    label: "Official Trailer",
    videoId: "irVNGjRFZGk",
    url: "https://www.youtube.com/watch?v=irVNGjRFZGk",
  },
];

export default function TrailerModal({ onClose }) {
  const [selectedId, setSelectedId] = useState("final");
  const active = TRAILERS.find((t) => t.id === selectedId) || TRAILERS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 p-3 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="animate-modal-pop w-full max-w-2xl space-y-3.5 rounded-2xl border border-slate-800 bg-slate-950 p-4 shadow-2xl sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Play className="h-3.5 w-3.5 fill-emerald-400" />
            </span>
            <div>
              <h2 className="font-mono-hud text-xs font-bold tracking-wider text-emerald-300 uppercase">
                Avengers: Doomsday // Briefing Room
              </h2>
              <p className="text-[11px] text-slate-400">
                Marvel Entertainment Official Preview
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close trailer modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Trailer Selector Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
            {TRAILERS.map((trailer) => (
              <button
                key={trailer.id}
                type="button"
                onClick={() => setSelectedId(trailer.id)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  selectedId === trailer.id
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {trailer.label}
              </button>
            ))}
          </div>

          <a
            href={active.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-emerald-300"
          >
            Watch on YouTube
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {/* 16:9 Responsive YouTube Embed */}
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-black">
          <iframe
            key={active.videoId}
            src={`https://www.youtube-nocookie.com/embed/${active.videoId}?rel=0`}
            title={`Avengers: Doomsday — ${active.label}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-xs text-slate-400">
            Hyped? Lock in your remaining rewatch schedule.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Back to Watch Queue
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

