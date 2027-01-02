import { ReactNode } from 'react'
import SectionCard from '@/components/site/section.card'

/** A card with a list of brief content rows, like the upcoming races */
export default function BriefContentSection({ title, icon, children }: { title: string, icon: string, children: ReactNode }) {
    return (
        <SectionCard title={title} icon={icon}>
            <div className="flex flex-col items-start gap-4 px-3 py-4">{children}</div>
        </SectionCard>
    )
}
