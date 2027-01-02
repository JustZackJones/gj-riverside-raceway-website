'use client'
import { Skeleton, SkeletonGroup } from '@/components/ui/ui'

const DRIVER_COUNT = 5
const METRIC_COUNT = 4

/** Placeholder shaped like a list of RaceEventRoundClassDriverResults */
export default function RaceResultsSkeleton() {
    return (
        <SkeletonGroup label="Loading results..." className="w-full divide-y divide-gray-300">
            {Array.from({ length: DRIVER_COUNT }, (_, driver) => (
                <div key={driver} className="flex w-full flex-col gap-1.5 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-1.5">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        <Skeleton className="h-6 w-[34px] shrink-0" />
                        <div className="min-w-0 space-y-1">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="hidden h-3 w-36 sm:block" />
                        </div>
                    </div>
                    <div className="grid grid-cols-4 gap-1 sm:flex">
                        {Array.from({ length: METRIC_COUNT }, (_, metric) => (
                            <Skeleton key={metric} className="h-7 sm:w-[110px]" />
                        ))}
                    </div>
                </div>
            ))}
        </SkeletonGroup>
    )
}
