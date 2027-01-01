'use client'

import { useEffect, useState } from 'react'
import { format, parseISO } from 'date-fns'
import BriefContentHeader from '@/components/site/brief/brief.content.header'
import TrackRulesSection, { RULE_SHEET_HEIGHT } from '@/components/site/rules/track.rules.section'
import TrackRulesSkeleton from '@/components/site/rules/track.rules.skeleton'
import { TrackRulesIcon, TrackRulesIconCredits } from '@/components/site/rules/track.rules.icon'
import Select from '@/components/ui/select'
import SidebarTabs from '@/components/ui/sidebar.tabs'
import { ContentWithIcon, Skeleton } from '@/components/ui/ui'
import API from '@/lib/api/api'
import type { TrackRuleSet, TrackRuleSetSummary } from '@/lib/services/track.rules.service'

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

function SourceLink({ href, label, icon }: { href: string, label: string, icon: string }) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded text-2xl transition-colors hover:bg-gray-100">
            <i aria-hidden="true" className={icon} />
        </a>
    )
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
    const [available, setAvailable] = useState<TrackRuleSetSummary[]>([])
    const [selectedId, setSelectedId] = useState<string>('')
    const [ruleSet, setRuleSet] = useState<TrackRuleSet | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(true)

    useEffect(() => {
        API.getTrackRuleSets()
            .then((data: TrackRuleSetSummary[]) => {
                const initial = data.find((summary) => summary.default) ?? data[0]
                setAvailable(data)
                setSelectedId(initial?.id ?? '')
                if (!initial) setIsLoading(false)
            })
            .catch(() => setIsLoading(false))
    }, [])

    useEffect(() => {
        if (!selectedId) return

        // Ignore a slow response when another rule set has been selected since
        let isCurrent = true
        setIsLoading(true)
        setRuleSet(null)
        API.getTrackRuleSet(selectedId)
            .then((data: TrackRuleSet) => { if (isCurrent) setRuleSet(data) })
            .catch(() => { if (isCurrent) setRuleSet(null) })
            .finally(() => { if (isCurrent) setIsLoading(false) })
        return () => { isCurrent = false }
    }, [selectedId])

    return (
        <section aria-label="Class Rules" className={`w-full overflow-hidden rounded border border-gray-300 bg-white ${className}`}
            style={{ maxWidth: width, ...style }}>
            {/* One row on larger screens. On small screens the dropdown drops below the title and links. */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-gray-300 p-3">
                <div><BriefContentHeader icon="fa-solid fa-gavel">Class Rules</BriefContentHeader></div>
                {/* Offsets the space Select leaves for a visible label */}
                <div className="order-last -mt-2 w-full sm:order-none sm:w-auto sm:min-w-0 sm:flex-1">
                    <Select
                        label="Rule Set"
                        labelClassName="sr-only"
                        selectClassName="w-full rounded border border-gray-300 bg-white px-2 py-2.5 text-sm"
                        showNavigation
                        value={selectedId}
                        onChange={setSelectedId}
                        disabled={available.length === 0}
                        emptyMessage={isLoading ? 'Loading...' : 'No rules available'}
                        options={available.map(({ id, title }) => ({ value: id, label: title }))}
                    />
                </div>
                <div className="ml-auto flex gap-1">
                    {ruleSet && <SourceLink href={API.trackRuleSetPdfRoute(ruleSet.id)} label="Open the original PDF" icon="fa-solid fa-file-pdf" />}
                    {ruleSet?.sourceUrl && <SourceLink href={ruleSet.sourceUrl} label="Open the original Facebook post" icon="fa-brands fa-facebook" />}
                </div>
            </div>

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
                <div className="border-t border-gray-300 px-3 py-2"><Skeleton className="h-4 w-80 sm:h-5" /></div>
            )}
            {ruleSet && (
                <div className="flex flex-wrap justify-between gap-x-4 border-t border-gray-300 px-3 py-2 text-xs text-gray-500 sm:text-sm">
                    <span>{getDocumentDetails(ruleSet)}</span>
                    {ruleSet.sections.length > 1 && <TrackRulesIconCredits sectionIds={ruleSet.sections.map(({ id }) => id)} />}
                </div>
            )}
        </section>
    )
}
