import { ReactNode } from 'react'
import BriefContentHeader from '@/components/site/brief/brief.content.header'

/** A narrow, centered column of brief content with a title, like the agenda or pricing */
export default function BriefContentSection({ title, icon, children }: { title: string, icon: string, children: ReactNode }) {
    return (
        <div className="mx-auto flex w-full max-w-[350px] flex-col items-start gap-4">
            <BriefContentHeader icon={icon}>{title}</BriefContentHeader>
            {children}
        </div>
    )
}
