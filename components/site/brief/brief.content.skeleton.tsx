'use client'
import { ContentWithIcon, InfoWithSubtext, Skeleton, SkeletonGroup } from '@/components/ui/ui'

/** Placeholder rows shaped like BriefContentRow */
export default function BriefContentSkeleton({ label, rows }: { label: string, rows: number }) {
    return (
        <SkeletonGroup label={label} className="flex w-full flex-col gap-4">
            {Array.from({ length: rows }, (_, index) => (
                <ContentWithIcon key={index} icon="skeleton h-5 w-5 rounded">
                    <InfoWithSubtext subText={<Skeleton className="my-0.5 h-4 w-56" />}>
                        <Skeleton className="mr-1 h-5 w-[95px]" />
                        <Skeleton className="h-4 w-40" />
                    </InfoWithSubtext>
                </ContentWithIcon>
            ))}
        </SkeletonGroup>
    )
}
