import type { LapClubConfig } from '@/lib/utils/lap.clubs';

/**
 * Lap clubs for each track and season. Members are worked out from LiveTime results, see "Lap Clubs" in the README.
 * Start a new season whenever the race length changes, or the track changes enough to reset the clubs.
 * The newest season goes first, since that's the one shown by default.
 */
export const lapClubs: LapClubConfig = {
    tracks: [
        {
            name: 'Carpet Oval',
            liveTimeTrack: 'Indoor Carpet Oval',
            seasons: [
                {
                    // The first 4 minute races on carpet were at the 10/24/2026 Test And Tune
                    name: 'Fall 2026', from: '2026-10-24', raceMinutes: 4, placeholder: true,
                    classes: [
                        { name: 'Losi 1/12 Stock Nascar', clubs: [65, 60, 55, 50] },
                        { name: '13.5 Super Stock', clubs: [85, 80, 75] },
                        { name: 'Hack Fab Late Model', clubs: [80, 75, 70] },
                        { name: 'Mod Losi Nascar', clubs: [80, 75, 65, 60] },
                        { name: 'Losi Nascar Novice', clubs: [55, 50, 45] },
                        { name: 'One Rc Open', clubs: [65, 60, 55] },
                    ],
                },
                {
                    // Starts at the first event on LiveTime that used this track
                    name: '2025-26', from: '2025-11-05', to: '2026-10-23', raceMinutes: 5, placeholder: true,
                    classes: [
                        { name: 'Losi 1/12 Stock Nascar', clubs: [75, 70, 65] },
                        { name: '13.5 Super Stock', clubs: [100, 95, 90] },
                        { name: 'Hack Fab Late Model', clubs: [95, 90, 85] },
                        { name: 'One Rc Open', clubs: [70, 65, 60] },
                        { name: 'Losi Nascar Novice', clubs: [65, 60, 55] },
                    ],
                },
            ],
        },
        {
            name: 'Dirt Oval',
            liveTimeTrack: 'Outdoor Dirt Oval',
            seasons: [
                {
                    // The earliest 4 minute races saved so far. Move this back to when the switch from 5 minutes really was.
                    name: 'Fall 2026', from: '2026-07-18', raceMinutes: 4, placeholder: true,
                    classes: [
                        { name: 'Losi 1/12 Stock Nascar', clubs: [45, 40, 35] },
                        { name: 'Losi Sprint', clubs: [50, 45, 40] },
                        { name: '360 Sprint', clubs: [60, 55, 50] },
                        { name: 'Late Model Buggy', clubs: [60, 55, 50] },
                        { name: 'Losi Late Model', clubs: [50, 45, 40] },
                        { name: 'Street Stock', clubs: [55, 50, 45] },
                        { name: 'Sc Modified', clubs: [50, 45, 40] },
                        { name: 'Sc Truck', clubs: [50, 45, 40] },
                        { name: '410 Sprint', clubs: [60, 55, 50] },
                        { name: 'Midget', clubs: [55, 50, 45] },
                        { name: 'Pro Truck', clubs: [55, 50, 45] },
                    ],
                },
            ],
        },
    ],
    trackCorrections: {
        // 7/21/2026 Carpet, which was created on the dirt track
        508805: 'Indoor Carpet Oval',
    },
};
