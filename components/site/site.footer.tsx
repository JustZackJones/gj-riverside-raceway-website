'use client'

import { ContentWithIcon } from '@/components/ui/ui'
import { footer } from '@/content/content'

export default function SiteFooter() {
    return (
        <div className="flex w-full flex-col items-center justify-center gap-4 bg-white py-8 shadow-[0_-8px_16px_-8px_rgba(0,0,0,0.15)] md:flex-row md:flex-wrap">
            {footer.map(({ items }, index) => (
                <div key={index} className="flex w-full max-w-[375px] flex-col items-start justify-center gap-4 px-2">
                    {/* The padding makes the links easier to tap, without moving the rows apart */}
                    {items.map(({ icon, content }) => <ContentWithIcon key={icon} icon={icon} className="[&_a]:py-2.5">{content}</ContentWithIcon>)}
                </div>
            ))}
        </div>
    )
}
