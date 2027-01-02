'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import ExplorerCard from '@/components/site/explorer.card'
import LapClubClass from '@/components/site/lap-clubs/lap.club.class'
import ButtonGroup from '@/components/ui/button.group'
import { ContentWithIcon, Skeleton, SkeletonGroup } from '@/components/ui/ui'
import API from '@/lib/api/api'
import useApi from '@/lib/api/use.api'

const CLASSES_SHOWN = 3

function formatDates(from: string, to?: string): string {
    const [start, end] = [from, to].map((date) => date && format(parseISO(date), 'MMM d, yyyy'))
    return end ? `${start} to ${end}` : `Since ${start}`
}

/** Everyone in each lap club, by track, season and class */
export default function LapClubs() {
    const [pickedTrack, setPickedTrack] = useState<string | null>(null)
    const [pickedSeason, setPickedSeason] = useState<string | null>(null)
    const [showAll, setShowAll] = useState(false)

    const { data, isLoading } = useApi('lap-clubs', () => API.getLapClubs())
    const tracks = data ?? []
    const track = tracks.find(({ name }) => name === pickedTrack) ?? tracks[0]
    const season = track?.seasons.find(({ name }) => name === pickedSeason) ?? track?.seasons[0]
    const hiddenCount = (season?.classes.length ?? 0) - CLASSES_SHOWN

    return (
        <ExplorerCard
            title="Lap Clubs"
            icon="fa-solid fa-medal"
            select={{
                label: 'Season',
                value: season?.name ?? '',
                onChange: (name) => { setPickedSeason(name); setShowAll(false) },
                disabled: !season,
                emptyMessage: isLoading ? 'Loading...' : 'No seasons available',
                options: (track?.seasons ?? []).map(({ name, raceMinutes }) => ({ value: name, label: `${name}, ${raceMinutes} minute races` })),
                links: [],
            }}
            toolbar={track && season && <>
                <div className="min-w-0 sm:w-72">
                    <ButtonGroup
                        label="Track"
                        value={track.name}
                        onChange={(name) => { setPickedTrack(name); setPickedSeason(null); setShowAll(false) }}
                        options={tracks.map(({ name }) => ({ value: name, label: name }))}
                    />
                </div>
                <p className="text-sm text-gray-600">
                    {formatDates(season.from, season.to)}. Hit the lap count once in any {season.raceMinutes} minute qualifier
                    or main and you&apos;re in, along with every club below it.
                </p>
            </>}
        >
            {season?.placeholder && (
                <ContentWithIcon icon="fa-solid fa-warning" className="border-b border-gray-300 bg-yellow-100 px-3 py-2 text-sm">
                    The lap counts for these clubs are placeholders, not the real cutoffs.
                </ContentWithIcon>
            )}

            {isLoading && (
                <SkeletonGroup label="Loading lap clubs" className="grid gap-3 p-3 md:grid-cols-3">
                    {[1, 2, 3].map((index) => <Skeleton key={index} className="h-72 w-full" />)}
                </SkeletonGroup>
            )}
            {!isLoading && !season && (
                <ContentWithIcon icon="fa-solid fa-circle-info" className="p-3">Lap clubs are unavailable right now, check back later.</ContentWithIcon>
            )}
            {track && season && (
                <div className="grid grid-cols-1 items-start gap-3 p-3 md:grid-cols-3">
                    {season.classes.slice(0, showAll ? undefined : CLASSES_SHOWN).map(({ name, clubs }) => (
                        <LapClubClass key={`${track.name}/${season.name}/${name}`} name={name} clubs={clubs} />
                    ))}
                </div>
            )}
            {hiddenCount > 0 && (
                <button type="button" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}
                    className="w-full cursor-pointer border-t border-gray-300 bg-gray-50 p-3 text-sm font-semibold hover:bg-gray-200">
                    {showAll ? 'Show fewer classes' : `Show ${hiddenCount} more ${hiddenCount === 1 ? 'class' : 'classes'}`}
                </button>
            )}
        </ExplorerCard>
    )
}
