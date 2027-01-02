'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import ExplorerCard from '@/components/site/explorer.card'
import TrackRulesSection, { RULE_SHEET_HEIGHT } from '@/components/site/rules/track.rules.section'
import TrackRulesSkeleton from '@/components/site/rules/track.rules.skeleton'
import { TrackRulesIcon, TrackRulesIconCredits } from '@/components/site/rules/track.rules.icon'
import type { SelectLink } from '@/components/ui/linked.select'
import SidebarTabs, { SIDEBAR_WIDTH } from '@/components/ui/sidebar.tabs'
import { ContentWithIcon, Skeleton } from '@/components/ui/ui'
import API from '@/lib/api/api'
import type { TrackRuleSet } from '@/lib/api/types'
import useApi from '@/lib/api/use.api'

function formatDate(date: string): string {
    return format(parseISO(date), 'MMMM d, yyyy')
}

/** Document title, edition, revision, and dates, skipping whatever the source doesn't provide */
function getDocumentDetails({ document }: TrackRuleSet): string {
    const edition = document.edition && !document.title.includes(document.edition) ? document.edition : null
    return [
        document.title,
        edition,
        document.revision,
        document.effectiveDate && `Effective ${formatDate(document.effectiveDate)}`,
        document.publishedDate && `Published ${formatDate(document.publishedDate)}`,
    ].filter(Boolean).join(' · ')
}

/** The original PDF. Becomes a list when there's a Facebook post too, so it always takes up the same space. */
function getSourceLink(ruleSet: TrackRuleSet | null): SelectLink {
    const link = { label: 'Open the original PDF', icon: 'fa-solid fa-arrow-up-right-from-square', className: 'text-base' }
    if (!ruleSet) return link

    const facebookIcon = 'fa-brands fa-facebook text-blue-600'
    const pdfHref = API.trackRuleSetPdfRoute(ruleSet.id)
    if (!ruleSet.sourceUrl) return { ...link, href: pdfHref }
    return {
        ...link,
        label: 'Original PDF and Facebook post',
        badge: facebookIcon,
        items: [
            { href: pdfHref, label: 'Original PDF', icon: 'fa-solid fa-file-pdf text-red-600' },
            { href: ruleSet.sourceUrl, label: 'Facebook post', icon: facebookIcon },
        ],
    }
}

/** A lone section fills the sheet, several get a sidebar to switch between them */
function RuleSetContent({ ruleSet }: { ruleSet: TrackRuleSet }) {
    if (ruleSet.sections.length === 1) return <TrackRulesSection section={ruleSet.sections[0]} />
    return (
        <SidebarTabs
            key={ruleSet.id}
            label="class list"
            tabs={ruleSet.sections.map((section) => ({
                id: section.id,
                label: section.number ? `${section.number} ${section.title}` : section.title,
                icon: <TrackRulesIcon sectionId={section.id} />,
                content: <TrackRulesSection section={section} />,
            }))}
        />
    )
}

export default function TrackRules({ className = '', style, width = '1100px' }: {
    className?: string
    style?: React.CSSProperties
    width?: string
}) {
    const [pickedId, setPickedId] = useState<string | null>(null)

    const ruleSets = useApi('rules', () => API.getTrackRuleSets())
    const available = ruleSets.data ?? []
    const selectedId = pickedId ?? (available.find((summary) => summary.default) ?? available[0])?.id ?? null

    const selected = useApi(selectedId && `rules/${selectedId}`, () => API.getTrackRuleSet(selectedId!))
    const isLoading = ruleSets.isLoading || selected.isLoading
    const ruleSet = isLoading ? null : selected.data

    return (
        <ExplorerCard
            title="Track Rules"
            icon="fa-solid fa-gavel"
            className={className}
            style={style}
            width={width}
            sidebarWidth={SIDEBAR_WIDTH}
            select={{
                label: 'Rule Set',
                value: selectedId ?? '',
                onChange: setPickedId,
                disabled: available.length === 0,
                emptyMessage: isLoading ? 'Loading...' : 'No rules available',
                options: available.map(({ id, title }) => ({ value: id, label: title.replace(/ Track Rules$/, '') })),
                links: [getSourceLink(ruleSet)],
            }}
        >
            {ruleSet?.reviewNotes.map((note, index) => (
                <ContentWithIcon key={index} icon="fa-solid fa-warning" className="border-b border-gray-300 px-3 py-2 text-sm">
                    Check PDF page {note.page}: {note.message}
                </ContentWithIcon>
            ))}

            {/* Always the same height, so the page doesn't jump while switching */}
            <div style={{ height: RULE_SHEET_HEIGHT }}>
                {ruleSet && <RuleSetContent ruleSet={ruleSet} />}
                {!ruleSet && isLoading && <TrackRulesSkeleton />}
                {!ruleSet && !isLoading && (
                    <ContentWithIcon icon="fa-solid fa-circle-info" className="p-3">These rules are unavailable right now, check back later.</ContentWithIcon>
                )}
            </div>

            {!ruleSet && isLoading && (
                <div className="border-t border-gray-300 bg-panel px-3 py-2"><Skeleton className="h-4 w-80 sm:h-5" /></div>
            )}
            {ruleSet && (
                <div className="flex flex-wrap justify-between gap-x-4 border-t border-gray-300 bg-panel px-3 py-2 text-xs text-gray-600 sm:text-sm">
                    <span>{getDocumentDetails(ruleSet)}</span>
                    {ruleSet.sections.length > 1 && <TrackRulesIconCredits sectionIds={ruleSet.sections.map(({ id }) => id)} />}
                </div>
            )}
        </ExplorerCard>
    )
}
