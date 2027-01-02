import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

export const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
export type Weekday = typeof weekdays[number];

export interface RaceProfile {
    name: string;
    venue: 'indoor' | 'outdoor';
    session: 'day' | 'night';
    chipClass: string;
    entry: number;
    additional: number;
    qualifiers: number;
    mains: number;
    doorsOpen: string;
    registrationClose: string;
    racingStart: string;
}

export interface Practice {
    name: string;
    icon: string;
    chipClass: string;
    entry: number;
}

interface DatedRule {
    effectiveFrom: string;
}

export interface RaceScheduleConfig<ProfileId extends string = string> {
    timezone: string;
    profiles: Record<ProfileId, RaceProfile>;
    weekdayRules: (DatedRule & { weekday: Weekday; profileId: ProfileId | null })[];
    defaultRules: (DatedRule & { profileId: ProfileId })[];
    dateOverrides: Partial<Record<string, ProfileId>>;
    practice: Practice;
}

export interface ResolvedRaceSchedule {
    date: string;
    weekday: Weekday;
    profileId: string;
    profile: RaceProfile;
    source: 'override' | 'weekday' | 'default';
    assumed: boolean;
}

export type RaceDaySchedule = Omit<ResolvedRaceSchedule, 'date'>;

function validateDate(date: string, field: string): void {
    const parsed = new Date(`${date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsed.getTime()) ||
        parsed.toISOString().slice(0, 10) !== date) {
        throw new Error(`Invalid race date at ${field}: ${date}`);
    }
}

export function validateRaceSchedule(config: RaceScheduleConfig): void {
    formatInTimeZone(new Date(0), config.timezone, 'yyyy-MM-dd');
    const checkProfile = (id: string, field: string) => {
        if (!Object.hasOwn(config.profiles, id)) throw new Error(`Unknown race profile at ${field}: ${id}`);
    };
    const checkPrice = (value: number, field: string) => {
        if (!Number.isFinite(value) || value < 0) throw new Error(`Invalid price at ${field}: ${value}`);
    };
    for (const [id, profile] of Object.entries(config.profiles)) {
        if (!profile.name.trim() || !['indoor', 'outdoor'].includes(profile.venue) ||
            !['day', 'night'].includes(profile.session)) {
            throw new Error(`Invalid race profile: ${id}`);
        }
        for (const field of ['doorsOpen', 'registrationClose', 'racingStart'] as const) {
            if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(profile[field])) {
                throw new Error(`Invalid race time at profiles.${id}.${field}: ${profile[field]}`);
            }
        }
        if (profile.doorsOpen > profile.registrationClose || profile.registrationClose > profile.racingStart) {
            throw new Error(`Invalid same-day race time ordering at profiles.${id}`);
        }
        checkPrice(profile.entry, `profiles.${id}.entry`);
        checkPrice(profile.additional, `profiles.${id}.additional`);
        for (const field of ['qualifiers', 'mains'] as const) {
            if (!Number.isInteger(profile[field]) || profile[field] < 0) {
                throw new Error(`Invalid race format at profiles.${id}.${field}`);
            }
        }
    }
    checkPrice(config.practice.entry, 'practice.entry');
    const ruleKeys = new Set<string>();
    for (const rule of config.weekdayRules) {
        if (!weekdays.includes(rule.weekday)) throw new Error(`Invalid race weekday: ${rule.weekday}`);
        validateDate(rule.effectiveFrom, `weekdayRules.${rule.weekday}.effectiveFrom`);
        const key = `${rule.weekday}:${rule.effectiveFrom}`;
        if (ruleKeys.has(key)) throw new Error(`Duplicate race weekday assignment: ${key}`);
        ruleKeys.add(key);
        if (rule.profileId !== null) checkProfile(rule.profileId, `weekdayRules.${key}`);
    }
    const defaultDates = new Set<string>();
    if (config.defaultRules.length === 0) throw new Error('At least one default race setup is required');
    for (const rule of config.defaultRules) {
        validateDate(rule.effectiveFrom, 'defaultRules.effectiveFrom');
        if (defaultDates.has(rule.effectiveFrom)) throw new Error(`Duplicate default race assignment: ${rule.effectiveFrom}`);
        defaultDates.add(rule.effectiveFrom);
        checkProfile(rule.profileId, `defaultRules.${rule.effectiveFrom}`);
    }
    for (const [date, id] of Object.entries(config.dateOverrides)) {
        validateDate(date, 'dateOverrides');
        if (id === undefined) throw new Error(`Missing race profile at dateOverrides.${date}`);
        checkProfile(id, `dateOverrides.${date}`);
    }
}

function latestRule<T extends DatedRule>(rules: T[], date: string): T | undefined {
    return rules.reduce<T | undefined>((latest, rule) =>
        rule.effectiveFrom <= date && (!latest || rule.effectiveFrom > latest.effectiveFrom) ? rule : latest,
    undefined);
}

export function getRaceDate(date: Date | string): string {
    const parsed = new Date(date);
    if (!Number.isFinite(parsed.getTime())) throw new Error(`Invalid stored race date: ${date}`);
    return formatInTimeZone(parsed, 'UTC', 'yyyy-MM-dd');
}

export function getTrackDate(now: Date, timezone: string): string {
    return formatInTimeZone(now, timezone, 'yyyy-MM-dd');
}

/** True from the race date through the end of the next day at the track, and for dates still to come */
export function isRaceDateRecent(raceDate: string, now: Date, timezone: string): boolean {
    validateDate(raceDate, 'isRaceDateRecent.raceDate');
    const yesterday = new Date(`${getTrackDate(now, timezone)}T00:00:00Z`);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    return raceDate >= yesterday.toISOString().slice(0, 10);
}

export function getRaceInstant(date: string, time: string, timezone: string): Date {
    validateDate(date, 'raceInstant.date');
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error(`Invalid race time: ${time}`);
    return fromZonedTime(`${date}T${time}:00`, timezone);
}

function getWeekday(date: string): Weekday {
    return weekdays[(new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7];
}

export function resolveRaceSchedule(date: string, config: RaceScheduleConfig): ResolvedRaceSchedule {
    validateDate(date, 'resolveRaceSchedule.date');
    validateRaceSchedule(config);
    const weekday = getWeekday(date);
    const override = config.dateOverrides[date];
    const rule = latestRule(config.weekdayRules.filter(rule => rule.weekday === weekday), date);
    const fallback = latestRule(config.defaultRules, date);
    const source = override !== undefined ? 'override' : rule?.profileId != null ? 'weekday' : 'default';
    const profileId = override ?? rule?.profileId ?? fallback?.profileId;
    if (profileId === undefined) throw new Error(`No default race setup applies to ${date}`);
    return { date, weekday, profileId, profile: config.profiles[profileId], source, assumed: source === 'default' };
}

export function getActiveRaceDays(date: string, config: RaceScheduleConfig): RaceDaySchedule[] {
    validateDate(date, 'getActiveRaceDays.date');
    validateRaceSchedule(config);
    return weekdays.flatMap(weekday => {
        const rule = latestRule(config.weekdayRules.filter(rule => rule.weekday === weekday), date);
        if (!rule || rule.profileId === null) return [];
        return [{ weekday, profileId: rule.profileId, profile: config.profiles[rule.profileId],
            source: 'weekday' as const, assumed: false }];
    });
}

export function getRaceIcon(profile: RaceProfile): string {
    return profile.session === 'day' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

export function getWeekdayLabel(weekday: Weekday): string {
    return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}`;
}

export function getRaceLabel(schedule: RaceDaySchedule): string {
    return `${getWeekdayLabel(schedule.weekday)} - ${schedule.profile.venue === 'indoor' ? 'Indoor' : 'Outdoor'}`;
}

export function getRaceDescription(schedule: RaceDaySchedule): string {
    return `${getRaceLabel(schedule)} ${schedule.profile.session === 'day' ? 'daytime' : 'night'} racing${schedule.assumed ? ' - assumed standard schedule' : ''}`;
}
