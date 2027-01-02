import type { RaceProfile, RaceScheduleConfig } from '@/lib/utils/race.schedule';

const profiles = {
    'indoor-night-v1': {
        name: 'Indoor night racing',
        venue: 'indoor',
        session: 'night',
        chipClass: 'bg-race-night text-white',
        entry: 20,
        additional: 10,
        qualifiers: 2,
        mains: 1,
        doorsOpen: '16:00',
        registrationClose: '18:00',
        racingStart: '18:30',
    },
    'saturday-indoor-day-v1': {
        name: 'Indoor daytime racing',
        venue: 'indoor',
        session: 'day',
        chipClass: 'bg-race-day text-white',
        entry: 25,
        additional: 10,
        qualifiers: 3,
        mains: 1,
        doorsOpen: '09:30',
        registrationClose: '10:30',
        racingStart: '11:00',
    },
} satisfies Record<string, RaceProfile>;

export const events = {
    timezone: 'America/Denver',
    profiles,
    // Baseline rules preserve the existing setup; retain these when adding dated changes.
    weekdayRules: [
        { weekday: 'tuesday', effectiveFrom: '0001-01-01', profileId: 'indoor-night-v1' },
        { weekday: 'saturday', effectiveFrom: '0001-01-01', profileId: 'saturday-indoor-day-v1' },
    ],
    defaultRules: [
        { effectiveFrom: '0001-01-01', profileId: 'indoor-night-v1' },
    ],
    dateOverrides: {},
    practice: {
        name: 'Practice',
        icon: 'fa-solid fa-road',
        chipClass: 'bg-emerald-800 text-white',
        entry: 5,
    },
} satisfies RaceScheduleConfig<keyof typeof profiles>;
