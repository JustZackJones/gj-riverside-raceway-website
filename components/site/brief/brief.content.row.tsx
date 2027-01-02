'use client'
import { InfoWithSubtext, ContentWithIcon, Chip } from '@/components/ui/ui'

type BriefContentRowProps = {
    icon: string,
    iconDescription?: string,
    titleClassName?: string,
    chipClass?: string,
    chipWidth?: string,
    name?: string,
    subtext?: React.ReactNode
    children?: React.ReactNode,
}

export default function BriefContentRow({icon, iconDescription, titleClassName, chipClass = "", chipWidth = "95px", name, subtext = "", children}: BriefContentRowProps) {
    function renderBriefContentRow(icon: string, chipClass: string, chipWidth: string, name?: string, subtext: React.ReactNode = "") {
        return (
            <ContentWithIcon icon={icon} iconDescription={iconDescription}>
                <InfoWithSubtext className="flex flex-col min-w-0" style={{width: 'auto'}} subText={subtext}>
                    {name !== undefined && <Chip className={`mr-1 ${chipClass}`} width={chipWidth}>{name}</Chip>}
                    <span className={`truncate ${titleClassName ?? "min-w-0 flex-1 text-sm"}`}>{children}</span>
                </InfoWithSubtext>
            </ContentWithIcon>
        )
    }

    return (renderBriefContentRow(icon, chipClass, chipWidth, name, subtext))
}
