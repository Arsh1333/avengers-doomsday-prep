import { useState, useEffect, useMemo, useCallback } from "react";
import { track } from "@vercel/analytics";
import {
  Clock,
  CheckCircle2,
  Circle,
  BookOpen,
  Film,
  Share2,
  Sparkles,
  RotateCcw,
  Play,
  ChevronDown,
  ChevronUp,
  Users,
  Calendar,
  List,
  X,
  Shield,
  Radar,
  Layers,
  Tv,
  HelpCircle,
  ExternalLink,
  Download,
} from "lucide-react";
import { TITLES, PRESETS } from "./data/titles";
import {
  buildPlan,
  buildWatchSchedule,
  calculateReadiness,
  exportScheduleToIcs,
  formatRuntime,
  buildShareUrl,
  parseWatchedFromUrl,
  getCountdownUntilRelease,
  getClearanceRank,
} from "./utils/planner";
import ReadinessCard from "./components/ReadinessCard";
import AvengersEmblem from "./components/AvengersEmblem";
import DoomsdayCountdown from "./components/DoomsdayCountdown";
import { ScreenGuide, LoreFaq } from "./components/GuideAndFaq";
import TrailerModal from "./components/TrailerModal";
import IntroSplash from "./components/IntroSplash";

const STORAGE_KEY = "doomsday_prep_watched_v1";
const SETTINGS_STORAGE_KEY = "doomsday_prep_settings_v1";
const INTRO_STORAGE_KEY = "doomsday_prep_seen_intro_v1";

const TIER_STYLES = {
  essential: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  high: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  optional: "bg-slate-700/40 text-slate-300 border-slate-600/40",
};

const FACTION_DOTS = {
  Avengers: "bg-sky-400",
  Multiverse: "bg-emerald-400",
  "X-Men": "bg-amber-400",
  "Fantastic Four": "bg-indigo-400",
};

const CLEARANCE_BADGE_STYLES = {
  emerald: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
  cyan: "border-sky-400/40 bg-sky-500/15 text-sky-300",
  amber: "border-amber-400/40 bg-amber-500/15 text-amber-300",
  sky: "border-blue-400/40 bg-blue-500/15 text-blue-300",
  zinc: "border-slate-600/50 bg-slate-800/70 text-slate-300",
};

const FACTIONS = ["All", "Avengers", "Multiverse", "X-Men", "Fantastic Four"];

export default function App() {
  // Always load the user's own progress from localStorage
  const [watchedIds, setWatchedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [];
  });

  // Load friend's progress separately if opened via a shared ?w=... link
  const [friendWatchedIds, setFriendWatchedIds] = useState(() => {
    const validIds = TITLES.map((t) => t.id);
    return parseWatchedFromUrl(validIds);
  });

  const [hoursPerWeek, setHoursPerWeek] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || "{}");
      if (typeof saved.hoursPerWeek === "number") return saved.hoursPerWeek;
    } catch {
      // ignore storage errors
    }
    return 6;
  });
  const [releaseDate, setReleaseDate] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || "{}");
      if (saved.releaseDate === "2026-12-17" || saved.releaseDate === "2026-12-18") {
        return saved.releaseDate;
      }
    } catch {
      // ignore storage errors
    }
    return "2026-12-17";
  });
  const [activeTab, setActiveTab] = useState("queue"); // "queue" | "lore" | "all"
  const [queueView, setQueueView] = useState("schedule"); // "schedule" | "list"
  const [factionFilter, setFactionFilter] = useState("All");
  const [showShareModal, setShowShareModal] = useState(false);
  const [showTrailerModal, setShowTrailerModal] = useState(false);
  const [showIntro, setShowIntro] = useState(() => {
    try {
      const reducedMotion = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)"
      )?.matches;
      if (reducedMotion) return false;
      return !localStorage.getItem(INTRO_STORAGE_KEY);
    } catch {
      return false;
    }
  });

  const handleIntroComplete = useCallback(() => {
    try {
      localStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setShowIntro(false);
  }, []);
  const [mobilePresetsOpen, setMobilePresetsOpen] = useState(
    () => watchedIds.length === 0
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const syncTime = () => setNowMs(Date.now());
    const timer = setInterval(syncTime, 1000);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncTime();
      }
    };

    window.addEventListener("focus", syncTime);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", syncTime);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(watchedIds));
    } catch {
      // ignore storage errors
    }
  }, [watchedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ hoursPerWeek, releaseDate })
      );
    } catch {
      // ignore storage errors
    }
  }, [hoursPerWeek, releaseDate]);

  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const todayYear = now.getFullYear();
  const todayMonth = now.getMonth();
  const todayDateNum = now.getDate();

  const currentDay = useMemo(
    () => new Date(todayYear, todayMonth, todayDateNum),
    [todayYear, todayMonth, todayDateNum]
  );

  const countdown = useMemo(
    () => getCountdownUntilRelease(releaseDate, now),
    [releaseDate, now]
  );

  const plan = useMemo(
    () => buildPlan(TITLES, watchedIds, hoursPerWeek, releaseDate, currentDay),
    [watchedIds, hoursPerWeek, releaseDate, currentDay]
  );

  const scheduledQueue = useMemo(
    () => buildWatchSchedule(plan.watchQueue, releaseDate, currentDay),
    [plan.watchQueue, releaseDate, currentDay]
  );

  const friendComparison = useMemo(() => {
    if (!friendWatchedIds) return null;

    const mySet = new Set(watchedIds);
    const friendSet = new Set(friendWatchedIds);
    const friendScore = calculateReadiness(TITLES, friendWatchedIds);

    const watchTogether = TITLES.filter(
      (t) => !mySet.has(t.id) && !friendSet.has(t.id)
    );

    return {
      friendScore,
      friendCount: friendWatchedIds.length,
      watchTogether,
    };
  }, [friendWatchedIds, watchedIds]);

  const dismissFriendCompare = () => {
    setFriendWatchedIds(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("w");
    window.history.replaceState({}, "", url.toString());
  };

  const clearance = useMemo(
    () => getClearanceRank(plan.readinessScore),
    [plan.readinessScore]
  );

  const filteredAllTitles = useMemo(() => {
    if (factionFilter === "All") return TITLES;
    return TITLES.filter((t) => t.faction === factionFilter);
  }, [factionFilter]);

  const toggleWatched = (id) => {
    setWatchedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyPreset = (preset) => {
    setWatchedIds(preset.watchedIds);
    track("preset_applied", { preset: preset.id });
  };

  const shareUrl = buildShareUrl(watchedIds);

  const tonightsPick = plan.watchQueue[0] || null;
  const upNextPick = plan.watchQueue[1] || null;

  const pacingText = useMemo(() => {
    const count = plan.watchQueue.length;
    if (count === 0) return "";
    const daysPerTitle = plan.daysLeft / count;
    if (daysPerTitle >= 1.5) {
      return `Watch 1 title every ${Math.round(daysPerTitle)} days to finish on time`;
    }
    if (daysPerTitle >= 0.85) {
      return "Watch about 1 title per day to finish on time";
    }
    return `Watch ~${Math.ceil(count / plan.daysLeft)} titles per day to stay on track`;
  }, [plan.daysLeft, plan.watchQueue.length]);

  return (
    <div className="avengers-backdrop min-h-screen text-slate-100 selection:bg-emerald-500/30">
      <div className="mx-auto max-w-6xl px-3.5 py-5 sm:px-6 sm:py-9">
        {/* Top Command Header */}
        <header className="mb-5 flex flex-col gap-3.5 border-b border-slate-800/80 pb-5 sm:mb-7 sm:flex-row sm:items-center sm:justify-between sm:pb-6">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div className="animate-hud-pulse-glow absolute inset-0 rounded-full bg-emerald-500/25 blur-md" />
              <AvengersEmblem
                animate
                className="relative h-11 w-11 sm:h-13 sm:w-13"
              />
            </div>

            <div className="min-w-0">
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono-hud text-[10px] font-bold tracking-[0.14em] text-emerald-300 uppercase">
                <Radar className="h-3 w-3 text-sky-400" />
                Avengers Initiative • Earth 616
              </div>
              <h1 className="font-display truncate text-2xl font-bold tracking-wide text-white uppercase sm:text-3xl">
                Avengers:{" "}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                  Doomsday
                </span>{" "}
                Prep
              </h1>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:items-center">
            <select
              aria-label="Select release region"
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 focus:border-emerald-400 focus:outline-none sm:w-auto"
            >
              <option value="2026-12-17">India / Early (Dec 17)</option>
              <option value="2026-12-18">Global / US (Dec 18)</option>
            </select>

            <button
              onClick={() => setShowShareModal(true)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.3)] transition hover:brightness-110 active:scale-[0.98] sm:w-auto"
            >
              <Share2 className="h-4 w-4" />
              Share Pass
            </button>
          </div>
        </header>

        {/* Compare with a Friend Banner */}
        {friendComparison && (
          <section className="mb-5 rounded-2xl border border-indigo-400/40 bg-indigo-950/35 p-4 shadow-[0_14px_32px_-20px_rgba(99,102,241,0.45)] sm:mb-6 sm:p-5">
            <div className="mb-2.5 flex items-start justify-between gap-3">
              <div className="inline-flex items-center gap-2 font-mono-hud text-xs font-bold tracking-wider text-indigo-300 uppercase">
                <Users className="h-4 w-4" />
                Friend Comparison ({friendComparison.friendCount} watched)
              </div>
              <button
                onClick={dismissFriendCompare}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white"
                aria-label="Close friend comparison"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm text-slate-200">
              Your friend is{" "}
              <span className="font-bold text-indigo-300">
                {friendComparison.friendScore}% ready
              </span>{" "}
              vs. your{" "}
              <span className="font-bold text-emerald-400">
                {plan.readinessScore}%
              </span>
              .
            </p>

            {friendComparison.watchTogether.length > 0 ? (
              <div className="mt-3 rounded-xl border border-indigo-400/20 bg-black/35 p-3.5">
                <p className="mb-2 text-xs font-semibold text-slate-400">
                  You both still need to watch (
                  {friendComparison.watchTogether.length}) — plan a watch party:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {friendComparison.watchTogether.slice(0, 5).map((item) => (
                    <span
                      key={item.id}
                      className="rounded-md border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 text-xs font-medium text-indigo-200"
                    >
                      {item.title}
                    </span>
                  ))}
                  {friendComparison.watchTogether.length > 5 && (
                    <span className="px-2 py-1 text-xs text-slate-400">
                      +{friendComparison.watchTogether.length - 5} more
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-emerald-300">
                Zero overlap left—between the two of you, every title is
                covered!
              </p>
            )}
          </section>
        )}

        {/* Mobile-First Ordered Grid -> Sticky 2-Column Desktop Layout */}
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Left Sticky Command Console (desktop) / Interleaved via `contents` (mobile) */}
          <aside className="contents lg:col-span-5 lg:sticky lg:top-6 lg:block lg:space-y-5">
            <div className="order-1">
              <DoomsdayCountdown
                countdown={countdown}
                releaseDate={releaseDate}
                daysLeft={plan.daysLeft}
              />
            </div>

            {/* Mission Readiness & Weekly Budget */}
            <section className="hud-panel order-3 rounded-2xl p-4 sm:p-5">
              <div className="mb-3.5 flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono-hud text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Mission Readiness
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="font-mono-hud text-3xl font-extrabold text-emerald-400 sm:text-4xl">
                      {plan.readinessScore}%
                    </span>
                    <span className="text-xs text-slate-400">
                      {watchedIds.length}/{TITLES.length} cleared
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono-hud text-[10px] font-bold tracking-wider uppercase ${CLEARANCE_BADGE_STYLES[clearance.tone]}`}
                  >
                    <Shield className="h-3 w-3" />
                    {clearance.code}
                  </span>
                  <p className="mt-1 text-xs font-medium text-slate-300">
                    {clearance.label}
                  </p>
                </div>
              </div>

              {/* Arc-Energy Progress Bar */}
              <div className="mb-2.5 h-2.5 w-full overflow-hidden rounded-full border border-slate-800 bg-slate-950/80">
                <div
                  className="animate-arc-sweep h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400 shadow-[0_0_12px_rgba(16,185,129,0.65)] transition-all duration-500 ease-out"
                  style={{ width: `${plan.readinessScore}%` }}
                />
              </div>

              <div className="mb-4 flex items-center justify-between text-[11px] text-slate-400 sm:mb-5">
                <span>
                  {clearance.nextAt
                    ? `${clearance.nextAt - plan.readinessScore}% to ${clearance.nextLabel}`
                    : "Maximum Omega Clearance reached"}
                </span>
                <span className="font-mono-hud text-sky-300">
                  {formatRuntime(plan.availableMins)} budget
                </span>
              </div>

              {/* Hours Per Week Slider */}
              <div className="space-y-2.5 border-t border-slate-800/80 pt-4">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="flex items-center gap-1.5 font-medium text-slate-200">
                    <Clock className="h-4 w-4 text-sky-400" />
                    Weekly watch time
                  </span>
                  <span className="font-mono-hud font-bold text-emerald-400">
                    {hoursPerWeek} hrs / wk
                  </span>
                </div>
                <div className="py-1.5">
                  <input
                    type="range"
                    min="2"
                    max="20"
                    step="1"
                    value={hoursPerWeek}
                    onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                    className="hud-slider w-full cursor-pointer"
                    aria-label="Weekly watch hours"
                  />
                </div>
                <div className="flex justify-between font-mono-hud text-[10px] text-slate-500">
                  <span>2h Stealth</span>
                  <span>10h Standard</span>
                  <span>20h Binge</span>
                </div>
              </div>
            </section>

            {/* Quick Start Presets (Collapsible on mobile, always open on desktop) */}
            <section className="hud-panel order-5 rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setMobilePresetsOpen((prev) => !prev)}
                  className="flex flex-1 items-center justify-between text-left lg:pointer-events-none"
                >
                  <h2 className="inline-flex items-center gap-1.5 font-mono-hud text-[11px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                    Quick Start Presets
                  </h2>
                  <span className="text-slate-400 lg:hidden">
                    {mobilePresetsOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {watchedIds.length > 0 && (
                  <button
                    onClick={() => setWatchedIds([])}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 font-mono-hud text-[11px] text-slate-400 transition hover:text-emerald-300"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>

              <div
                className={`mt-3 space-y-2 ${
                  mobilePresetsOpen ? "block" : "hidden lg:block"
                }`}
              >
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => applyPreset(preset)}
                    className="group flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-slate-950/60 px-3.5 py-2.5 text-left transition hover:border-emerald-400/45 hover:bg-slate-900 active:scale-[0.99]"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white transition group-hover:text-emerald-300 sm:text-sm">
                        {preset.label}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {preset.description}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono-hud text-[10px] text-slate-500 transition group-hover:text-emerald-400">
                      APPLY →
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </aside>

          {/* Right Primary Mission Workspace */}
          <div className="contents lg:col-span-7 lg:block lg:space-y-5">
            {/* Tonight's Pick Banner (Appears 2nd on mobile, right below countdown!) */}
            {tonightsPick && (
              <section className="order-2 relative overflow-hidden rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-emerald-950/65 via-slate-900/95 to-slate-950 p-4 shadow-[0_18px_40px_-22px_rgba(16,185,129,0.45)] sm:p-6">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/80 via-sky-400/80 to-transparent" />

                <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 font-mono-hud text-xs font-bold tracking-wider text-emerald-400 uppercase">
                      <Play className="h-3.5 w-3.5 fill-emerald-400" />
                      Tonight&apos;s Pick
                    </div>
                    <h2 className="font-display text-xl font-bold tracking-wide text-white sm:text-[26px]">
                      {tonightsPick.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {formatRuntime(tonightsPick.runtimeMins)} •{" "}
                      {tonightsPick.faction} •{" "}
                      <span className="font-medium text-emerald-300">
                        {pacingText}
                      </span>
                    </p>
                  </div>

                  <button
                    onClick={() => toggleWatched(tonightsPick.id)}
                    className="inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.35)] transition hover:bg-emerald-400 active:scale-[0.98] sm:w-auto"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark Watched
                  </button>
                </div>

                {upNextPick && (
                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs text-slate-400">
                    <span className="truncate">
                      Up next:{" "}
                      <strong className="font-medium text-slate-200">
                        {upNextPick.title}
                      </strong>
                    </span>
                    <span className="shrink-0 font-mono-hud text-[11px] text-slate-400">
                      {formatRuntime(upNextPick.runtimeMins)}
                    </span>
                  </div>
                )}
              </section>
            )}

            {/* Tabs + Lists */}
            <div className="order-4 space-y-4">
              {/* Navigation Tabs: Swipeable on mobile, clean wrap on desktop */}
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-slate-800/90 pb-3 sm:flex-wrap">
                <button
                  onClick={() => setActiveTab("queue")}
                  className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                    activeTab === "queue"
                      ? "border border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <Film className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="sm:hidden">
                    Queue ({plan.watchQueue.length})
                  </span>
                  <span className="hidden sm:inline">
                    Watch Queue ({plan.watchQueue.length})
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("lore")}
                  className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                    activeTab === "lore"
                      ? "border border-amber-400/35 bg-amber-500/15 text-amber-300"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="sm:hidden">
                    Recaps ({plan.skipAndRead.length})
                  </span>
                  <span className="hidden sm:inline">
                    Skip &amp; Read ({plan.skipAndRead.length})
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("all")}
                  className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                    activeTab === "all"
                      ? "border border-sky-400/35 bg-sky-500/15 text-sky-300"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="sm:hidden">All ({TITLES.length})</span>
                  <span className="hidden sm:inline">
                    All Titles ({TITLES.length})
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab("screens")}
                  className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                    activeTab === "screens"
                      ? "border border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <Tv className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  Best Screens
                </button>

                <button
                  onClick={() => setActiveTab("faq")}
                  className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                    activeTab === "faq"
                      ? "border border-emerald-400/35 bg-emerald-500/15 text-emerald-300"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <HelpCircle className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  Lore FAQ
                </button>
              </div>

              {/* Faction Filter Pills on All Titles tab (Swipeable on mobile) */}
              {activeTab === "all" && (
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
                  {FACTIONS.map((faction) => {
                    const active = factionFilter === faction;
                    return (
                      <button
                        key={faction}
                        onClick={() => setFactionFilter(faction)}
                        className={`min-h-[36px] shrink-0 rounded-full border px-3.5 py-1.5 font-mono-hud text-[11px] font-semibold transition ${
                          active
                            ? "border-sky-400/50 bg-sky-500/20 text-sky-200"
                            : "border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                        }`}
                      >
                        {faction}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Tab Content */}
              <main key={activeTab} className="animate-hud-enter space-y-3">
                {activeTab === "queue" && (
                  <>
                    {plan.watchQueue.length === 0 ? (
                      <div className="hud-panel rounded-2xl p-6 text-center sm:p-8">
                        <p className="font-display text-xl font-bold tracking-wide text-white uppercase">
                          {plan.unwatchedCount === 0
                            ? "You're 100% Ready — Avengers Assemble!"
                            : "Weekly Budget Too Tight For A Full Movie"}
                        </p>
                        <p className="mt-1.5 text-sm text-slate-400">
                          {plan.unwatchedCount === 0
                            ? "Generate your Readiness Pass and share it with your squad."
                            : "Increase your weekly watch time slider or switch to Skip & Read for 30-second lore refreshers."}
                        </p>
                      </div>
                    ) : (
                      <>
                        {/* Schedule vs List Toggle + .ics Export */}
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs text-slate-400">
                            {queueView === "schedule"
                              ? `Auto-paced from ${currentDay.toLocaleDateString("en-US", { month: "short", day: "numeric" })} until release eve`
                              : "Ordered by priority and story chronology"}
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                track("schedule_ics_exported", {
                                  count: plan.watchQueue.length,
                                });
                                exportScheduleToIcs(
                                  plan.watchQueue,
                                  releaseDate,
                                  currentDay
                                );
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/50 hover:text-emerald-300 active:scale-[0.98]"
                            >
                              <Download className="h-3.5 w-3.5 text-emerald-400" />
                              Export .ics
                            </button>

                            <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900/90 p-0.5">
                              <button
                                onClick={() => setQueueView("schedule")}
                                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                  queueView === "schedule"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                <Calendar className="h-3.5 w-3.5" />
                                Schedule
                              </button>
                              <button
                                onClick={() => setQueueView("list")}
                                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                                  queueView === "list"
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                <List className="h-3.5 w-3.5" />
                                List
                              </button>
                            </div>
                          </div>
                        </div>

                        {queueView === "schedule" ? (
                          <div className="space-y-3">
                            {scheduledQueue.map((item) => (
                              <div
                                key={item.id}
                                className="flex flex-col gap-1.5 sm:flex-row sm:items-stretch sm:gap-3"
                              >
                                <div className="flex shrink-0 items-center justify-between rounded-xl border border-slate-800/90 bg-slate-900/80 px-3.5 py-2 sm:w-28 sm:flex-col sm:justify-center sm:text-center">
                                  <span className="font-mono-hud text-xs font-bold text-emerald-400">
                                    {item.dateLabel}
                                  </span>
                                  {item.dateLabel !== item.fullDate && (
                                    <span className="text-[11px] text-slate-400">
                                      {item.fullDate}
                                    </span>
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <TitleRow
                                    item={item}
                                    watched={false}
                                    onToggle={toggleWatched}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          plan.watchQueue.map((item) => (
                            <TitleRow
                              key={item.id}
                              item={item}
                              watched={false}
                              onToggle={toggleWatched}
                            />
                          ))
                        )}
                      </>
                    )}
                  </>
                )}

                {activeTab === "lore" && (
                  <>
                    {plan.skipAndRead.length === 0 ? (
                      <div className="hud-panel rounded-2xl p-6 text-center text-sm text-slate-400 sm:p-8">
                        Everything remaining fits in your Watch Queue! No need
                        to skip anything.
                      </div>
                    ) : (
                      plan.skipAndRead.map((item) => (
                        <LoreCard
                          key={item.id}
                          item={item}
                          onToggle={toggleWatched}
                        />
                      ))
                    )}
                  </>
                )}

                {activeTab === "all" &&
                  filteredAllTitles.map((item) => (
                    <TitleRow
                      key={item.id}
                      item={item}
                      watched={watchedIds.includes(item.id)}
                      onToggle={toggleWatched}
                    />
                  ))}

                {activeTab === "screens" && <ScreenGuide />}
                {activeTab === "faq" && <LoreFaq />}
              </main>
            </div>
          </div>
        </div>

        {/* Stylistic Command Hub Footer */}
        <footer className="mt-10 border-t border-slate-800/80 pt-6 pb-4">
          <div className="hud-panel mx-auto max-w-xl rounded-2xl p-4 sm:px-5 sm:py-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="font-mono-hud text-[10px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                Mission Hub Links
              </span>
              <span className="font-mono-hud text-[10px] text-emerald-400/90">
                AVENGERS: DOOMSDAY
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  track("trailer_modal_opened");
                  setShowTrailerModal(true);
                }}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 active:scale-[0.98]"
              >
                <Play className="h-3.5 w-3.5 fill-emerald-400" />
                Official Trailer
              </button>

              <a
                href={
                  releaseDate === "2026-12-17"
                    ? "https://www.hotstar.com/"
                    : "https://www.disneyplus.com/"
                }
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("stream_hub_clicked")}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/50 hover:text-sky-300"
              >
                <Tv className="h-3.5 w-3.5 text-sky-400" />
                <span>Stream Disney+ / Hotstar</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            </div>
          </div>
        </footer>
      </div>

      {showShareModal && (
        <ReadinessCard
          plan={plan}
          countdown={countdown}
          releaseDate={releaseDate}
          watchedCount={watchedIds.length}
          totalCount={TITLES.length}
          shareUrl={shareUrl}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {showTrailerModal && (
        <TrailerModal onClose={() => setShowTrailerModal(false)} />
      )}

      {showIntro && <IntroSplash onComplete={handleIntroComplete} />}
    </div>
  );
}

function TitleRow({ item, watched, onToggle }) {
  const [showRecap, setShowRecap] = useState(false);
  const dotColor = FACTION_DOTS[item.faction] || "bg-slate-400";

  return (
    <div
      onClick={() => onToggle(item.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle(item.id);
        }
      }}
      className={`cursor-pointer rounded-xl border p-3.5 transition-all duration-150 active:scale-[0.995] sm:p-4 ${
        watched
          ? "border-emerald-500/20 bg-emerald-950/15 opacity-75"
          : "border-slate-800/90 bg-slate-900/65 hover:-translate-y-0.5 hover:border-sky-400/40 hover:bg-slate-900/95"
      }`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 shrink-0 text-emerald-400"
            aria-label={watched ? "Mark unwatched" : "Mark watched"}
          >
            {watched ? (
              <CheckCircle2 className="h-6 w-6 sm:h-5 sm:w-5" />
            ) : (
              <Circle className="h-6 w-6 text-slate-600 sm:h-5 sm:w-5" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                className={`text-sm font-semibold sm:text-base ${
                  watched ? "text-slate-400 line-through" : "text-white"
                }`}
              >
                {item.title}
              </h3>
              <span
                className={`rounded-md border px-2 py-0.5 font-mono-hud text-[10px] font-semibold uppercase ${
                  TIER_STYLES[item.tier]
                }`}
              >
                {item.tier}
              </span>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
              <span>{item.year}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
                {item.faction}
              </span>
              <span>•</span>
              <span className="capitalize">{item.type}</span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 pl-9 sm:justify-end sm:pl-0">
          <span className="font-mono-hud text-xs font-medium text-slate-300 sm:order-2 sm:w-14 sm:text-right">
            {formatRuntime(item.runtimeMins)}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowRecap((prev) => !prev);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-400/50 hover:text-emerald-300 active:scale-[0.97] sm:order-1 sm:min-h-[32px] sm:px-2.5 sm:py-1"
          >
            Refresher
            {showRecap ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {showRecap && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-hud-enter mt-3.5 border-t border-slate-800/90 pt-3 pl-2 sm:pl-8"
        >
          <p className="mb-1.5 font-mono-hud text-[10px] font-bold tracking-wider text-emerald-400 uppercase">
            30-Second Doomsday Refresher
          </p>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-300 sm:space-y-1.5">
            {item.recap.map((bullet, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-emerald-400">▸</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function LoreCard({ item, onToggle }) {
  const dotColor = FACTION_DOTS[item.faction] || "bg-slate-400";

  return (
    <div className="hud-panel rounded-xl p-4 sm:p-5">
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-white">{item.title}</h3>
            <span
              className={`rounded-md border px-2 py-0.5 font-mono-hud text-[10px] font-bold uppercase ${
                TIER_STYLES[item.tier]
              }`}
            >
              {item.tier}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 font-mono-hud text-[11px] text-slate-400">
            <span>SAVES {formatRuntime(item.runtimeMins)}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
              {item.faction}
            </span>
          </p>
        </div>

        <button
          onClick={() => onToggle(item.id)}
          className="min-h-[40px] w-full shrink-0 rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 font-mono-hud text-xs font-semibold text-slate-200 transition hover:border-emerald-400 hover:text-emerald-300 active:scale-[0.98] sm:w-auto sm:py-1.5"
        >
          Mark Done
        </button>
      </div>

      <ul className="space-y-2 text-sm leading-relaxed text-slate-300 sm:space-y-1.5">
        {item.recap.map((bullet, idx) => (
          <li key={idx} className="flex gap-2">
            <span className="text-emerald-400">▸</span>
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
