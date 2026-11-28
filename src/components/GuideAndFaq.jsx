import { useState } from "react";
import {
  Tv,
  AlertTriangle,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  MapPin,
  HelpCircle,
} from "lucide-react";

const SCREEN_FORMATS = [
  {
    name: "Dolby Cinema (2D / 3D)",
    badge: "Best Overall",
    badgeStyle: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    visuals:
      "Dual-laser Dolby Vision projection with deep blacks and high brightness (fixes dim 3D glasses).",
    audio: "Dolby Atmos spatial overhead sound.",
    verdict:
      "Top pick if available in your city. Closest—and often superior—to IMAX in contrast and sound.",
  },
  {
    name: "Infinity Vision (EPIQ / PXL / PLF)",
    badge: "Disney's IMAX Alternative",
    badgeStyle: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    visuals:
      "Disney's new certification for large-format screens with bright laser projection and calibrated picture.",
    audio: "Dolby Atmos or high-output surround sound.",
    verdict:
      "Look for the Infinity Vision tag on EPIQ, PXL, PCX, or HDR by Barco screens if Dolby Cinema is sold out.",
  },
  {
    name: "4DX / MX4D 3D",
    badge: "Thrill Ride",
    badgeStyle: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    visuals: "Standard screen size paired with active 3D glasses.",
    audio:
      "Standard surround + motion seats, wind, mist, and strobe effects.",
    verdict:
      "Fun for a second rewatch, but moving seats can be distracting during heavy dialogue scenes on opening night.",
  },
  {
    name: "Laser 2D / Standard 2D",
    badge: "Best Value / No Glasses",
    badgeStyle: "bg-slate-700/40 text-slate-300 border-slate-600/40",
    visuals:
      "Brightest, sharpest picture with zero 3D dimming or ghosting.",
    audio: "Dolby 7.1 or Atmos depending on the auditorium.",
    verdict:
      "Best choice if 3D glasses give you eye strain or headaches—just check that the hall has a laser projector.",
  },
];

const LORE_FAQS = [
  {
    id: "kang",
    question: "Wait—what happened to Kang after Loki Season 2?",
    tags: ["loki", "kang", "tva", "quantumania", "multiverse"],
    answer:
      "At the end of Loki Season 2, the TVA pivoted from pruning timelines to tracking Kang variants across the multiverse. Mobius briefly mentions a variant caused trouble in a '616-adjacent realm' (Quantumania) and was handled. While the Council of Kangs was teased, the saga shifted its primary multiversal threat to Doctor Doom.",
  },
  {
    id: "incursion",
    question: "What is an Incursion and why does it matter?",
    tags: ["incursion", "doctor strange", "multiverse", "earth-616", "clea"],
    answer:
      "Introduced in Doctor Strange in the Multiverse of Madness, an Incursion happens when the boundary between two universes erodes and they collide—destroying one or both realities completely. Jumping between universes or dreamwalking accelerates them, setting up the exact multiversal collision course in Doomsday.",
  },
  {
    id: "anchor-being",
    question: "What is an Anchor Being from Deadpool & Wolverine?",
    tags: ["anchor being", "deadpool", "wolverine", "x-men", "earth-10005"],
    answer:
      "An Anchor Being is a single vital individual whose existence sustains their entire universe. When that person dies (like Logan in Earth-10005), their universe begins a slow decay until it ceases to exist. This concept explains why multiple universes are suddenly unstable at once.",
  },
  {
    id: "universes",
    question: "Which universes are colliding in Avengers: Doomsday?",
    tags: [
      "earth-616",
      "earth-828",
      "earth-10005",
      "fantastic four",
      "x-men",
      "timeline",
    ],
    answer:
      "Three main realities converge: Earth-616 (the main MCU Avengers & Thunderbolts*), Earth-828 (the retro-futuristic home of The Fantastic Four: First Steps), and Earth-10005 (the Fox X-Men universe connected via Deadpool & Wolverine and The Marvels post-credits scene).",
  },
  {
    id: "monica-xmen",
    question: "How did Monica Rambeau end up with the X-Men?",
    tags: ["marvels", "monica", "beast", "x-men", "post-credits"],
    answer:
      "In the climax of The Marvels, Monica Rambeau seals a tear in space-time from the opposite side, trapping herself in an alternate universe. In the mid-credits scene, she wakes up in a medical bay alongside a variant of her mother (Binary) and Beast (Kelsey Grammer) from the X-Men reality.",
  },
  {
    id: "new-avengers",
    question: "Why are there two different Avengers teams now?",
    tags: [
      "thunderbolts",
      "sam wilson",
      "captain america",
      "new avengers",
      "sentry",
    ],
    answer:
      "After Captain America: Brave New World, Sam Wilson begins rebuilding an official Avengers team. Meanwhile, in Thunderbolts*, Valentina Allegra de Fontaine publicly rebrands her squad (Yelena, Bucky, Red Guardian, Ghost, U.S. Agent, and Bob/Sentry) as the 'New Avengers,' creating tension over who actually leads Earth-616's defense.",
  },
  {
    id: "rdj-doom",
    question:
      "Is Robert Downey Jr. playing a Tony Stark variant or Victor von Doom?",
    tags: ["rdj", "tony stark", "doctor doom", "iron man", "endgame"],
    answer:
      "Marvel officially announced Robert Downey Jr. as Victor von Doom. However, having the face of Earth-616's greatest hero return as its ultimate threat is deliberately designed to shake the surviving Avengers—making Infinity War and Endgame essential emotional context.",
  },
  {
    id: "skippable",
    question:
      "Can I skip Secret Invasion, She-Hulk, and Echo before Doomsday?",
    tags: ["skip", "secret invasion", "she-hulk", "echo", "disney+"],
    answer:
      "Yes. If you're short on time, those street-level or standalone shows have minimal impact on the core multiversal plot. Prioritize Loki S1–S2, Deadpool & Wolverine, Thunderbolts*, and The Fantastic Four: First Steps first.",
  },
];

export function ScreenGuide() {
  const [city, setCity] = useState("");

  const handleFindScreens = (e) => {
    e.preventDefault();
    const location = city.trim() || "near me";
    const query = encodeURIComponent(
      `Avengers Doomsday Dolby Cinema OR Infinity Vision OR EPIQ tickets ${location}`
    );
    window.open(
      `https://www.google.com/search?q=${query}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="space-y-5">
      {/* Why No IMAX Callout */}
      <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4 sm:p-5">
        <div className="mb-2 flex items-center gap-2 font-mono-hud text-xs font-bold tracking-wider text-amber-300 uppercase">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          Why isn&apos;t it showing in IMAX?
        </div>
        <p className="text-sm leading-relaxed text-slate-300">
          <span className="font-semibold text-white">Dune: Part Three</span>{" "}
          locked an exclusive IMAX run for the December holiday window. In
          response, Disney launched{" "}
          <span className="font-semibold text-amber-300">Infinity Vision</span>
          —a certification highlighting the best large-format non-IMAX screens
          (like Dolby Cinema, EPIQ, and PXL).
        </p>
      </div>

      {/* Format Cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {SCREEN_FORMATS.map((format) => (
          <div
            key={format.name}
            className="hud-panel flex flex-col justify-between rounded-xl p-4"
          >
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-white">{format.name}</h3>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono-hud text-[10px] font-semibold uppercase ${format.badgeStyle}`}
                >
                  {format.badge}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                <span className="font-semibold text-slate-400">Picture:</span>{" "}
                {format.visuals}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                <span className="font-semibold text-slate-400">Sound:</span>{" "}
                {format.audio}
              </p>
            </div>

            <p className="mt-3 border-t border-slate-800 pt-2.5 text-xs font-medium text-emerald-300">
              {format.verdict}
            </p>
          </div>
        ))}
      </div>

      {/* Quick City Screen Finder */}
      <form
        onSubmit={handleFindScreens}
        className="hud-panel rounded-xl p-4"
      >
        <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
          <MapPin className="h-3.5 w-3.5 text-emerald-400" />
          Find Dolby Cinema / Infinity Vision screens in your city
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Pune, Mumbai, Bangalore, Chicago..."
            className="min-h-[44px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 active:scale-[0.98]"
          >
            <Tv className="h-4 w-4" />
            Search Screens
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}

export function LoreFaq() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState("kang");

  const normalized = query.trim().toLowerCase();

  const filteredFaqs = LORE_FAQS.filter((faq) => {
    if (!normalized) return true;
    return (
      faq.question.toLowerCase().includes(normalized) ||
      faq.answer.toLowerCase().includes(normalized) ||
      faq.tags.some((tag) => tag.includes(normalized))
    );
  });

  const handleAskGoogle = () => {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(
      `MCU Avengers Doomsday ${query.trim()}`
    )}`;
    window.open(searchUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a lore doubt (e.g. Kang, Incursion, X-Men, Anchor Being)..."
          className="min-h-[46px] w-full rounded-xl border border-slate-800 bg-slate-900/75 py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      {/* FAQ Accordion */}
      {filteredFaqs.length > 0 ? (
        <div className="space-y-2.5">
          {filteredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="overflow-hidden rounded-xl border border-slate-800/90 bg-slate-900/60"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex min-h-[52px] w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-slate-900"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold text-white">
                    <HelpCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                    {faq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>

                {isOpen && (
                  <div className="animate-hud-enter border-t border-slate-800 bg-slate-950/50 px-4 py-3.5 pl-4 text-sm leading-relaxed text-slate-300 sm:pl-10">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="hud-panel rounded-xl p-6 text-center">
          <p className="text-sm font-medium text-slate-300">
            No built-in answer for &ldquo;{query}&rdquo; yet.
          </p>
          <button
            type="button"
            onClick={handleAskGoogle}
            className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Ask Google about &ldquo;{query}&rdquo;
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Always-available fallback when user types a custom question */}
      {normalized && filteredFaqs.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/40 px-4 py-3 text-xs text-slate-400">
          <span>Still confused about &ldquo;{query}&rdquo;?</span>
          <button
            type="button"
            onClick={handleAskGoogle}
            className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:text-emerald-300"
          >
            Search on Google
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

