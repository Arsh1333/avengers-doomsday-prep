const TIER_WEIGHTS = {
    essential: 3,
    high: 2,
    optional: 1,
};

const TIER_ORDER = {
    essential: 0,
    high: 1,
    optional: 2,
};

/**
 * Returns whole days left until the chosen release date (minimum 1 so pacing math stays safe).
 */
export function getDaysUntilRelease(releaseDateStr = "2026-12-17", now = new Date()) {
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${releaseDateStr}T00:00:00`);
    const diffMs = target.getTime() - today.getTime();
    const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return Math.max(1, days);
}

/**
 * Returns live countdown breakdown (days, hours, minutes, seconds) until release.
 */
export function getCountdownUntilRelease(releaseDateStr = "2026-12-17", now = new Date()) {
    const target = new Date(`${releaseDateStr}T00:00:00`);
    const totalMs = Math.max(0, target.getTime() - now.getTime());

    const days = Math.floor(totalMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((totalMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((totalMs % (1000 * 60)) / 1000);

    return {
        totalMs,
        days,
        hours,
        minutes,
        seconds,
        isReleased: totalMs === 0,
    };
}

/**
 * Maps readiness score to an Avengers Initiative clearance rank.
 */
export function getClearanceRank(readinessScore) {
    if (readinessScore >= 100) {
        return { code: "OMEGA", label: "Earth's Mightiest", tone: "emerald", nextAt: null, nextLabel: null };
    }
    if (readinessScore >= 75) {
        return { code: "LEVEL 7", label: "Senior Avenger", tone: "cyan", nextAt: 100, nextLabel: "OMEGA" };
    }
    if (readinessScore >= 45) {
        return { code: "LEVEL 4", label: "Field Operative", tone: "amber", nextAt: 75, nextLabel: "LEVEL 7" };
    }
    if (readinessScore >= 15) {
        return { code: "LEVEL 2", label: "Initiative Recruit", tone: "sky", nextAt: 45, nextLabel: "LEVEL 4" };
    }
    return { code: "STANDBY", label: "Civilian Protocol", tone: "zinc", nextAt: 15, nextLabel: "LEVEL 2" };
}

/**
 * Weighted readiness percentage (Essential titles count 3x, High 2x, Optional 1x).
 */
export function calculateReadiness(titles, watchedIds) {
    const watchedSet = new Set(watchedIds);
    let earned = 0;
    let total = 0;

    for (const item of titles) {
        const weight = TIER_WEIGHTS[item.tier] || 1;
        total += weight;
        if (watchedSet.has(item.id)) {
            earned += weight;
        }
    }

    return total === 0 ? 0 : Math.round((earned / total) * 100);
}

/**
 * Splits unwatched titles into:
 * - watchQueue: fits within the user's remaining time budget (prioritizing Essential -> High -> Optional)
 * - skipAndRead: overflows the budget, routed to 30-Second Lore Cards
 */
export function buildPlan(titles, watchedIds, hoursPerWeek, releaseDateStr = "2026-12-17", now = new Date()) {
    const watchedSet = new Set(watchedIds);
    const daysLeft = getDaysUntilRelease(releaseDateStr, now);
    const availableMins = Math.round((daysLeft / 7) * hoursPerWeek * 60);

    const unwatched = titles
        .filter((t) => !watchedSet.has(t.id))
        .sort((a, b) => {
            const tierDiff = TIER_ORDER[a.tier] - TIER_ORDER[b.tier];
            if (tierDiff !== 0) return tierDiff;
            return a.year - b.year;
        });

    const watchQueue = [];
    const skipAndRead = [];
    let queueMins = 0;

    for (const item of unwatched) {
        if (queueMins + item.runtimeMins <= availableMins) {
            watchQueue.push(item);
            queueMins += item.runtimeMins;
        } else {
            skipAndRead.push(item);
        }
    }

    const totalRemainingMins = unwatched.reduce((sum, item) => sum + item.runtimeMins, 0);

    return {
        daysLeft,
        availableMins,
        watchQueue,
        skipAndRead,
        queueMins,
        totalRemainingMins,
        readinessScore: calculateReadiness(titles, watchedIds),
        unwatchedCount: unwatched.length,
    };
}

/**
 * Formats minutes into readable hours/minutes (e.g., 149 -> "2h 29m").
 */
export function formatRuntime(mins) {
    if (mins <= 0) return "0m";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
}

/**
 * Encodes watched IDs into a shareable URL (?w=1,2,6).
 */
export function buildShareUrl(watchedIds) {
    const url = new URL(window.location.href);
    if (watchedIds.length > 0) {
        url.searchParams.set("w", watchedIds.join(","));
    } else {
        url.searchParams.delete("w");
    }
    return url.toString();
}

/**
 * Reads watched IDs from the current URL query string if present.
 */
export function parseWatchedFromUrl(validIds) {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("w");
    if (!raw) return null;

    const validSet = new Set(validIds);
    return raw
        .split(",")
        .map((n) => Number(n))
        .filter((n) => !Number.isNaN(n) && validSet.has(n));
}

/**
 * Spreads the watchQueue across actual calendar dates between today and the night before release.
 */
export function buildWatchSchedule(watchQueue, releaseDateStr = "2026-12-17", now = new Date()) {
    const count = watchQueue.length;
    if (count === 0) return [];

    const daysLeft = getDaysUntilRelease(releaseDateStr, now);
    // Keep the last scheduled movie at least 1 day before release when possible
    const usableDays = Math.max(1, daysLeft - 1);
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    return watchQueue.map((item, index) => {
        const dayOffset = Math.floor((index * usableDays) / count);
        const targetDate = new Date(today);
        targetDate.setDate(today.getDate() + dayOffset);

        let dateLabel;
        if (dayOffset === 0) {
            dateLabel = "Tonight";
        } else if (dayOffset === 1) {
            dateLabel = "Tomorrow";
        } else {
            dateLabel = targetDate.toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
            });
        }

        return {
            ...item,
            dateLabel,
            fullDate: targetDate.toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
            }),
        };
    });
}

function formatIcsDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}${month}${day}`;
}

/**
 * Generates an RFC 5545 all-day .ics calendar string for the current watchQueue.
 */
export function generateScheduleIcs(watchQueue, releaseDateStr = "2026-12-17", now = new Date()) {
    if (!watchQueue.length) return "";

    const daysLeft = getDaysUntilRelease(releaseDateStr, now);
    const usableDays = Math.max(1, daysLeft - 1);
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const dtStamp = new Date(now).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

    const events = watchQueue.map((item, index) => {
        const dayOffset = Math.floor((index * usableDays) / watchQueue.length);
        const start = new Date(today);
        start.setDate(today.getDate() + dayOffset);

        const end = new Date(start);
        end.setDate(start.getDate() + 1);

        return [
            "BEGIN:VEVENT",
            `UID:doomsday-prep-${item.id}-${formatIcsDate(start)}@doomsdayprep`,
            `DTSTAMP:${dtStamp}`,
            `DTSTART;VALUE=DATE:${formatIcsDate(start)}`,
            `DTEND;VALUE=DATE:${formatIcsDate(end)}`,
            `SUMMARY:Watch: ${item.title} (Doomsday Prep)`,
            `DESCRIPTION:${item.faction} • ${formatRuntime(item.runtimeMins)} — Avengers: Doomsday catch-up`,
            "END:VEVENT",
        ].join("\r\n");
    });

    return [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Doomsday Prep//Watch Schedule//EN",
        ...events,
        "END:VCALENDAR",
    ].join("\r\n");
}

/**
 * Downloads the current watchQueue as an all-day .ics calendar file.
 */
export function exportScheduleToIcs(watchQueue, releaseDateStr = "2026-12-17", now = new Date()) {
    const icsContent = generateScheduleIcs(watchQueue, releaseDateStr, now);
    if (!icsContent) return;

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "doomsday-watch-schedule.ics";
    link.click();
    URL.revokeObjectURL(url);
}