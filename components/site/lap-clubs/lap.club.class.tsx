'use client'

import { useState } from 'react'
import LapClubMemberRow from '@/components/site/lap-clubs/lap.club.member'
import type { LapClubTrackStandings } from '@/lib/api/types'

type Club = LapClubTrackStandings['seasons'][number]['classes'][number]['clubs'][number]

const MEMBERS_SHOWN = 5

/** Gold, silver and bronze for a class's three highest clubs */
const CLUB_COLORS = ['bg-yellow-500', 'bg-slate-300', 'bg-orange-300']

/** A class's clubs, and everyone in the selected one */
export default function LapClubClass({ name, clubs }: { name: string, clubs: Club[] }) {
    // Starts on the highest club that anyone has reached
    const [selected, setSelected] = useState(Math.max(0, clubs.findIndex(({ members }) => members.length > 0)))
    const [showAll, setShowAll] = useState(false)
    const { laps, members } = clubs[selected]

    return (
        <section aria-label={name} className="min-w-0 overflow-hidden rounded border border-gray-300">
            <h2 className="truncate px-3 pt-2 font-semibold" title={name}>{name}</h2>
            <div role="group" aria-label={`${name} lap clubs`} className="flex gap-1.5 border-b border-gray-300 px-3 py-2">
                {clubs.map((club, index) => (
                    <button
                        key={club.laps}
                        type="button"
                        aria-pressed={index === selected}
                        aria-label={`${club.laps} lap club, ${club.members.length} in it`}
                        onClick={() => { setSelected(index); setShowAll(false) }}
                        className={`min-w-0 flex-1 cursor-pointer rounded border-2 py-1.5 text-center leading-tight text-black hover:brightness-95`
                            + ` focus-visible:outline-2 focus-visible:outline-offset-2 ${CLUB_COLORS[index] ?? 'bg-gray-200'} `
                            + (index === selected ? 'border-black' : 'border-transparent')}
                    >
                        <span className="block text-xl font-bold">{club.laps}</span>
                        <span className="block text-xs">{club.members.length} in</span>
                    </button>
                ))}
            </div>
            <h3 className="bg-gray-100 px-3 py-2 text-sm font-semibold">{laps} Lap Club</h3>

            {members.length === 0 && <p className="px-3 py-4 text-sm text-gray-600">Nobody has hit {laps} laps yet this season.</p>}
            <div className="divide-y divide-gray-200">
                {members.slice(0, showAll ? undefined : MEMBERS_SHOWN).map((member) => (
                    <LapClubMemberRow key={`${laps}/${member.driverName}`} member={member} club={laps} />
                ))}
            </div>
            {members.length > MEMBERS_SHOWN && (
                <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}
                    className="w-full cursor-pointer border-t border-gray-300 bg-gray-50 p-2 text-sm font-semibold hover:bg-gray-200">
                    {showAll ? 'Show fewer drivers' : `Show all ${members.length} drivers`}
                </button>
            )}
        </section>
    )
}
