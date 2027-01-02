'use client'

import { ReactNode } from 'react'
import type { DriverResult } from '@/lib/api/types'

function formatSeconds(value: number | null, decimals: number = 2): string {
	if (value === null || Number.isNaN(value)) {
		return decimals > 0 ? `--.${''.padEnd(decimals, '-')}` : '--'
	}

	const minutes = Math.floor(value / 60)
	const seconds = value - (minutes * 60)
	const decimalPadding = decimals > 0 ? decimals + 3 : 2
	const secondsText = seconds.toFixed(decimals).padStart(decimalPadding, '0')

	if (minutes > 0) return `${minutes}:${secondsText}`
	return seconds.toFixed(decimals)
}

function formatConsistency(value: number | null): string {
	if (value === null || Number.isNaN(value)) return '--.-%'
	return `${value.toFixed(1)}%`
}

const COLUMNS = {
	laps: { label: 'Laps', icon: 'fa-solid fa-road' },
	time: { label: 'Time', icon: 'fa-solid fa-stopwatch' },
	fastest: { label: 'Best', icon: 'fa-solid fa-bolt' },
	consistency: { label: 'Consistency', shortLabel: 'Cons.', icon: 'fa-solid fa-chart-line' },
}

// The header and every row share the table's columns. Below tablet width those are only as wide as their longest value, leaving the rest for names.
// From there up every chip is 110px wide, and the last column also has to fit the row's 12px of padding.
const ROW_CLASS = 'col-span-full grid grid-cols-subgrid items-center px-3'

function Metric({ column, className, children }: { column: keyof typeof COLUMNS, className: string, children: ReactNode }) {
	return (
		<span className={`flex items-center justify-center whitespace-nowrap rounded px-(--chip-padding) py-1 font-mono text-xs sm:px-2 sm:text-sm ${className}`}>
			{/* Only the narrowest phones have no room for icons. Font Awesome's own display style would win over hidden, so it goes on a wrapper. */}
			<span aria-hidden="true" className="mr-0.5 flex items-center text-[10px] max-[350px]:hidden sm:mr-1 sm:text-sm"><i className={COLUMNS[column].icon} /></span>
			{children}
		</span>
	)
}

function DriverResultRow({ result }: { result: DriverResult }) {
	return (
		<div className={`${ROW_CLASS} bg-white py-1.5 odd:bg-gray-200`}>
			<div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
				<span className="min-w-6 shrink-0 rounded bg-header px-1 py-0.5 text-center font-mono text-xs font-semibold text-white sm:min-w-[34px] sm:text-sm">
					P{result.finishPosition}
				</span>

				<div className="flex min-w-0 flex-1 flex-col items-start">
					<span className="max-w-full truncate text-[13px] font-semibold leading-tight sm:text-sm">
						{result.driverName || 'Unknown Driver'}
					</span>
					<span className="max-w-full truncate text-xs text-gray-600 max-sm:hidden">
						Qual: {result.qualifyingPosition ?? '--'}
						{result.behind ? ` | Behind: ${result.behind}` : ''}
					</span>
				</div>
			</div>

			<Metric column="laps" className="bg-white font-semibold text-black inset-ring inset-ring-gray-400">{result.laps ?? '--'}</Metric>
			<Metric column="time" className="bg-accent-bright font-semibold text-white">{formatSeconds(result.totalTime)}</Metric>
			<Metric column="fastest" className="bg-yellow-500 font-semibold text-black">{formatSeconds(result.fastestLap)}</Metric>
			<Metric column="consistency" className="bg-link font-semibold text-white">{formatConsistency(result.consistency)}</Metric>
		</div>
	)
}

/** Every driver in a race, one row each at any screen size */
export default function RaceEventRoundClassDriverResults({ results }: { results: DriverResult[] }) {
	// Chips get more padding as the phone gets wider, without taking any room from the names
	return (
		<div className="grid [--chip-padding:clamp(4px,calc((100vw-336px)/8),8px)] grid-cols-[minmax(0,1fr)_repeat(4,max-content)] gap-x-1 divide-y divide-gray-300 md:grid-cols-[minmax(0,1fr)_repeat(3,110px)_122px]">
			<div className={`${ROW_CLASS} bg-panel py-1 text-[11px] font-semibold text-gray-600 sm:text-xs`}>
				<span>Driver</span>
				{Object.values(COLUMNS).map(({ label, ...column }) => (
					<span key={label} className="text-center">
						{'shortLabel' in column
							? <><abbr title={label} className="no-underline sm:hidden">{column.shortLabel}</abbr><span className="max-sm:hidden">{label}</span></>
							: label}
					</span>
				))}
			</div>
			{results.map((result) => <DriverResultRow key={result.id} result={result} />)}
		</div>
	)
}
