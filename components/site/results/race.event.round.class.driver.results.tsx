'use client'

import { Chip } from '@/components/ui/ui'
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

function formatLaps(value: number | null): string {
	return `${value ?? '--'} laps`
}

/** One of a driver's numbers. All the same width, which keeps them in columns. */
function Metric({ icon, className, children }: { icon: string, className: string, children: string }) {
	return (
		<span className={`flex items-center justify-center whitespace-nowrap rounded py-1 font-mono text-[clamp(11px,3.5vw,13px)] sm:min-w-[110px] sm:px-2 sm:text-sm ${className}`}>
			<i aria-hidden="true" className={`${icon} mr-1`} />
			{children}
		</span>
	)
}

export default function RaceEventRoundClassDriverResults({
	result,
}: {
	result: DriverResult
}) {
	return (
		<div className="flex w-full flex-col gap-1.5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-1.5">
			<div className="flex min-w-0 flex-1 items-center gap-1">
				<Chip className="bg-header px-1 py-0.5 font-mono font-semibold text-white" width="34px">
					P{result.finishPosition}
				</Chip>

				{/* On phones the details go across from the name instead of below it */}
				<div className="flex min-w-0 flex-1 items-baseline justify-between gap-2 sm:flex-col sm:items-start sm:gap-0">
					<span className="min-w-0 max-w-full truncate text-base font-semibold leading-tight sm:text-sm">
						{result.driverName || 'Unknown Driver'}
					</span>
					<span className="shrink-0 text-xs text-gray-500">
						Qual: {result.qualifyingPosition ?? '--'}
						{result.behind ? ` | Behind: ${result.behind}` : ''}
					</span>
				</div>
			</div>

			{/* A row of four equal columns on phones, where the metrics go below the driver */}
			<div className="grid grid-cols-4 gap-1 sm:flex sm:items-center">
				<Metric icon="fa-solid fa-road" className="bg-gray-200 text-black">{formatLaps(result.laps)}</Metric>
				<Metric icon="fa-solid fa-stopwatch" className="bg-accent-bright font-semibold text-white">{formatSeconds(result.totalTime)}</Metric>
				<Metric icon="fa-solid fa-bolt" className="bg-yellow-500 font-semibold text-black">{formatSeconds(result.fastestLap)}</Metric>
				<Metric icon="fa-solid fa-chart-line" className="bg-link font-semibold text-white">{formatConsistency(result.consistency)}</Metric>
			</div>
		</div>
	)
}
