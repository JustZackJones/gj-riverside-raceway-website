'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { livetime } from '@/content/livetime'
import type { LapClubMember, LapClubRun } from '@/lib/api/types'

function formatDate(date: string): string {
    return format(parseISO(date), 'MMM d, yyyy')
}

function formatTime(seconds: number): string {
    return `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(2).padStart(5, '0')}`
}

function RunDetails({ label, run }: { label: string, run: LapClubRun }) {
    return (
        <div>
            <dt className="text-gray-600">{label}</dt>
            <dd>
                <span className="font-semibold">{run.laps} laps{run.totalTime !== null && ` in ${formatTime(run.totalTime)}`}</span>
                <span className="block">{run.race}, {formatDate(run.date)}</span>
                <a href={livetime.getHeatResultsLink(run.raceResultID)} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-blue-700 underline">
                    See this race on LiveTime
                </a>
            </dd>
        </div>
    )
}

/** A driver in a lap club, which opens to show how they got in */
export default function LapClubMemberRow({ member, club }: { member: LapClubMember, club: number }) {
    const [isOpen, setIsOpen] = useState(false)
    const { driverName, joined, best, highestClub } = member

    return (
        <div>
            <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}
                className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 focus-visible:outline-2 focus-visible:-outline-offset-2">
                <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{driverName}</span>
                    <span className="block text-xs text-gray-600">{formatDate(joined.date)}</span>
                </span>
                {highestClub > club && <span className="shrink-0 rounded bg-gray-200 px-2 py-1 text-xs font-semibold">Also in {highestClub}</span>}
                <i aria-hidden="true" className={`fa-solid fa-chevron-down shrink-0 text-xs text-gray-500 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <dl className="space-y-1 bg-gray-50 px-3 py-2 text-sm">
                    <RunDetails label={joined.raceResultID === best.raceResultID ? 'Got in with their best run' : 'Got in'} run={joined} />
                    {joined.raceResultID !== best.raceResultID && <RunDetails label="Best run" run={best} />}
                </dl>
            )}
        </div>
    )
}
