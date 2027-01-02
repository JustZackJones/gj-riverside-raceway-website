export interface LapClubSeason {
    name: string;
    /** First race date, like "2026-10-24" */
    from: string;
    /** Last race date. Left out while the season is still going. */
    to?: string;
    /** Only races of this length count */
    raceMinutes: number;
    /** The cutoffs are guesses. Shows a notice until this is removed. */
    placeholder?: boolean;
    /** Shown in this order. The name is the class on LiveTime, without "(Heat 1/2)" or "A-Main". */
    classes: { name: string; clubs: number[] }[];
}

export interface LapClubConfig {
    tracks: {
        name: string;
        /** The event's "Race Track" on LiveTime */
        liveTimeTrack: string;
        seasons: LapClubSeason[];
    }[];
    /** Corrects events that were created on the wrong track, as LiveTime event id -> LiveTime track */
    trackCorrections: Partial<Record<number, string>>;
}

/** One driver's result in one race */
export interface LapClubResult {
    eventID: number;
    track: string | null;
    /** The event's date, like "2026-12-08" */
    date: string;
    raceResultID: number;
    completedAt: Date | null;
    roundName: string;
    className: string;
    finishPosition: number;
    driverName: string | null;
    laps: number | null;
    totalTime: number | null;
    /** As LiveTime shows it, like "4:00 Timed". Empty for races saved before this was collected. */
    raceLength: string | null;
}

export interface LapClubRun {
    raceResultID: number;
    date: string;
    race: string;
    laps: number;
    totalTime: number | null;
}

export interface LapClubMember {
    driverName: string;
    /** The first run that reached the club */
    joined: LapClubRun;
    /** Their best run in the class that season */
    best: LapClubRun;
    /** The highest club they're in */
    highestClub: number;
}

export type LapClubTrackStandings = {
    name: string;
    seasons: (Omit<LapClubSeason, 'classes'> & {
        classes: { name: string; clubs: { laps: number; members: LapClubMember[] }[] }[];
    })[];
};

/** A timed race runs until the leader finishes the lap they're on, so it ends at most about a lap late */
const LONGEST_LAP_SECONDS = 12;

/** How many minutes a race was set to, or null if it wasn't a timed race of whole minutes, like a 100 lap race */
export function getRaceMinutes(raceLength: string | null, leaderTime: number | null): number | null {
    if (raceLength) {
        const match = raceLength.match(/^(\d+):(\d{2}) Timed$/i);
        return match && match[2] === '00' ? parseInt(match[1], 10) : null;
    }
    // Saved without a length, so go by when the leader finished
    if (!leaderTime || leaderTime < 60 || leaderTime % 60 > LONGEST_LAP_SECONDS) return null;
    return Math.floor(leaderTime / 60);
}

/** "Losi Nascar (Heat 1/3)" and "Losi Nascar A-Main" are both "Losi Nascar" */
export function splitClassName(className: string): { name: string; race: string } {
    const match = className.match(/^(.*?)\s*(?:\((Heat \d+\/\d+)\)|([A-Z]-Main))$/i);
    return match ? { name: match[1], race: match[2] ?? match[3] } : { name: className.trim(), race: '' };
}

export function validateLapClubs(config: LapClubConfig): void {
    const isDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date));
    for (const track of config.tracks) {
        for (const season of track.seasons) {
            const field = `${track.name}, ${season.name}`;
            if (!isDate(season.from) || (season.to !== undefined && (!isDate(season.to) || season.to < season.from))) {
                throw new Error(`Invalid lap club dates for ${field}: ${season.from} to ${season.to}`);
            }
            for (const { name, clubs } of season.classes) {
                if (clubs.length === 0 || clubs.some((laps) => !Number.isInteger(laps) || laps <= 0)) {
                    throw new Error(`Invalid lap clubs for ${field}, ${name}: ${clubs}`);
                }
            }
        }
    }
}

const key = (name: string) => name.trim().toLowerCase();

/** Who is in each club, newest member first. One run at or above a club's laps gets a driver in, along with every club below it. */
export function getLapClubStandings(config: LapClubConfig, results: LapClubResult[]): LapClubTrackStandings[] {
    validateLapClubs(config);

    const leaderTimes = new Map(results.filter((result) => result.finishPosition === 1).map((result) => [result.raceResultID, result.totalTime]));
    const oldestFirst = [...results].sort((a, b) => a.date.localeCompare(b.date)
        || (a.completedAt?.getTime() ?? 0) - (b.completedAt?.getTime() ?? 0) || a.raceResultID - b.raceResultID);

    return config.tracks.filter((track) => track.seasons.length > 0).map((track) => ({
        name: track.name,
        seasons: track.seasons.map(({ classes, ...season }) => {
            // By class, then by driver
            const runs = new Map<string, Map<string, { driverName: string, run: LapClubRun }[]>>();
            for (const result of oldestFirst) {
                if (!result.driverName || !result.laps) continue;
                if ((config.trackCorrections[result.eventID] ?? result.track) !== track.liveTimeTrack) continue;
                if (result.date < season.from || (season.to && result.date > season.to)) continue;
                if (getRaceMinutes(result.raceLength, leaderTimes.get(result.raceResultID) ?? null) !== season.raceMinutes) continue;

                const { name, race } = splitClassName(result.className);
                const drivers = runs.get(key(name)) ?? new Map();
                const driverRuns = drivers.get(key(result.driverName)) ?? [];
                driverRuns.push({
                    driverName: result.driverName,
                    run: {
                        raceResultID: result.raceResultID, date: result.date, laps: result.laps, totalTime: result.totalTime,
                        // Mains are all in a round called "Main Events", so "A-Main" says more
                        race: /main$/i.test(race) ? race : result.roundName,
                    },
                });
                runs.set(key(name), drivers.set(key(result.driverName), driverRuns));
            }

            return {
                ...season,
                classes: classes.map(({ name, clubs }) => {
                    const highestFirst = [...clubs].sort((a, b) => b - a);
                    const drivers = [...(runs.get(key(name))?.values() ?? [])].map((driverRuns) => ({
                        driverRuns,
                        best: driverRuns.reduce((best, next) => next.run.laps > best.run.laps
                            || (next.run.laps === best.run.laps && (next.run.totalTime ?? Infinity) < (best.run.totalTime ?? Infinity)) ? next : best),
                    }));
                    return {
                        name,
                        clubs: highestFirst.map((laps) => ({
                            laps,
                            members: drivers.flatMap(({ driverRuns, best }) => {
                                const index = driverRuns.findIndex(({ run }) => run.laps >= laps);
                                if (index === -1) return [];
                                return [{
                                    driverName: best.driverName, joined: driverRuns[index].run, best: best.run,
                                    highestClub: highestFirst.find((club) => best.run.laps >= club)!,
                                }];
                            }).sort((a, b) => b.joined.date.localeCompare(a.joined.date) || b.joined.raceResultID - a.joined.raceResultID
                                || a.driverName.localeCompare(b.driverName)),
                        })),
                    };
                }),
            };
        }),
    }));
}
