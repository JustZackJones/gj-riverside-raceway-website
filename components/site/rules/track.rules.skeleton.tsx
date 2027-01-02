'use client'
import { Skeleton, SkeletonGroup } from '@/components/ui/ui'

const LINE_WIDTHS = ['w-11/12', 'w-4/5', 'w-full', 'w-2/3', 'w-5/6', 'w-3/4', 'w-11/12', 'w-1/2']

/** Placeholder shaped like a TrackRulesSection: a title bar with rules below it */
export default function TrackRulesSkeleton() {
    return (
        <SkeletonGroup label="Loading rules..." className="h-full w-full overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-gray-300 bg-panel px-4 py-2">
                <Skeleton className="h-6 w-48 sm:h-7" />
                <Skeleton className="h-4 w-20" />
            </div>
            <div className="space-y-5 px-4 py-4">
                {LINE_WIDTHS.map((width, index) => (
                    <div key={index} className="flex items-center gap-3">
                        <Skeleton className="h-2 w-2 shrink-0" />
                        <Skeleton className={`h-4 ${width}`} />
                    </div>
                ))}
            </div>
        </SkeletonGroup>
    )
}
