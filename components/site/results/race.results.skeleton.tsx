'use client'
import { Skeleton, SkeletonGroup } from '@/components/ui/ui'

const DRIVER_COUNT = 5
const METRIC_WIDTHS = ['w-8', 'w-[60px]', 'w-11', 'w-12']

/** Placeholder shaped like a list of RaceEventRoundClassDriverResults */
export default function RaceResultsSkeleton() {
    return (
        <SkeletonGroup label="Loading results..." className="w-full divide-y divide-gray-300">
            {Array.from({ length: DRIVER_COUNT }, (_, driver) => (
                <div key={driver} className="flex w-full items-center justify-between gap-2 px-3 py-1.5 sm:gap-4">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        <Skeleton className="h-5 w-7 shrink-0 sm:h-6 sm:w-[34px]" />
                        <div className="min-w-0 space-y-1">
                            <Skeleton className="h-4 w-20 sm:w-28" />
                            <Skeleton className="hidden h-3 w-36 sm:block" />
                        </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                        {METRIC_WIDTHS.map((width) => <Skeleton key={width} className={`h-6 sm:h-7 md:w-[110px] ${width}`} />)}
                    </div>
                </div>
            ))}
        </SkeletonGroup>
    )
}
