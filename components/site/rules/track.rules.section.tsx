'use client'

import Image from 'next/image'
import { ContentWithIcon } from '@/components/ui/ui'
import { RuleContent, RuleItem, RuleLink, RuleSection, RuleTable } from '@/content/rules/rule.schema'

function PageReference({ page, pageEnd }: { page: number, pageEnd?: number }) {
    return (
        <span className="whitespace-nowrap text-xs text-gray-500">
            {pageEnd ? `PDF pages ${page}-${pageEnd}` : `PDF page ${page}`}
        </span>
    )
}

/** Renders text with the hyperlinks the PDF had embedded in it */
function LinkedText({ text, links = [] }: { text: string, links?: RuleLink[] }) {
    const link = links.find(({ text: linkText }) => text.includes(linkText))
    if (!link) return <>{text}</>

    const start = text.indexOf(link.text)
    const otherLinks = links.filter((other) => other !== link)
    return (
        <>
            <LinkedText text={text.slice(0, start)} links={otherLinks} />
            <a href={link.url} target="_blank" rel="noopener noreferrer" className="break-words text-blue-800 underline">{link.text}</a>
            <LinkedText text={text.slice(start + link.text.length)} links={otherLinks} />
        </>
    )
}

/** Page references are only repeated on content that isn't entirely on its section's page */
function ContentPageReference({ item, sectionPage }: { item: RuleContent, sectionPage: number }) {
    if (item.page === sectionPage && !item.pageEnd) return null
    return <> <PageReference page={item.page} pageEnd={item.pageEnd} /></>
}

function RuleList({ rules, sectionPage }: { rules: RuleItem[], sectionPage: number }) {
    return (
        <ul className="list-disc space-y-1 pl-6 marker:text-accent">
            {rules.map((rule) => (
                <li key={rule.id} className={rule.number ? 'list-none' : ''}>
                    {rule.number && <span className="font-semibold text-accent">{rule.number} </span>}
                    <LinkedText text={rule.text} links={rule.links} />
                    <ContentPageReference item={rule} sectionPage={sectionPage} />
                    {rule.rules && rule.rules.length > 0 && <RuleList rules={rule.rules} sectionPage={sectionPage} />}
                </li>
            ))}
        </ul>
    )
}

/** Plain table rather than the sortable UI table, since rule rows must stay in document order */
function RuleContentTable({ table, sectionPage }: { table: RuleTable, sectionPage: number }) {
    return (
        <div className="w-full overflow-x-auto">
            <table className="w-full border border-gray-300 bg-white text-left">
                <caption className="text-left font-semibold">
                    {table.caption}<ContentPageReference item={table} sectionPage={sectionPage} />
                </caption>
                <thead className="bg-gray-200">
                    <tr>{table.headers.map((header, index) => <th key={index} scope="col" className="border border-gray-300 px-2 py-1">{header}</th>)}</tr>
                </thead>
                <tbody>
                    {table.rows.map((row, rowIndex) => (
                        <tr key={rowIndex} className="even:bg-gray-50">{row.map((cell, index) => <td key={index} className="border border-gray-300 px-2 py-1">{cell}</td>)}</tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

/** Groups neighboring rules so they share a single list, while keeping document order */
function groupContent(content: RuleContent[]): (RuleItem[] | Exclude<RuleContent, RuleItem>)[] {
    const groups: (RuleItem[] | Exclude<RuleContent, RuleItem>)[] = []
    for (const item of content) {
        const previous = groups[groups.length - 1]
        if (item.type !== 'rule') groups.push(item)
        else if (Array.isArray(previous)) previous.push(item)
        else groups.push([item])
    }
    return groups
}

/** Shows the PDF's own picture when there is one, with its transcription available as text */
function SectionBody({ section }: { section: RuleSection }) {
    if (!section.image) return <SectionContent section={section} />
    const { src, width, height } = section.image
    return (
        <div className="w-full space-y-2">
            <a href={src} target="_blank" rel="noopener noreferrer" title="Open full size" className="block" style={{ maxWidth: '800px' }}>
                <Image src={src} alt={section.title} width={width} height={height} sizes="(max-width: 840px) 100vw, 800px"
                    className="h-auto w-full rounded border border-gray-300" />
            </a>
            <details className="text-sm text-gray-600">
                <summary className="cursor-pointer">Read as text</summary>
                <div className="pt-2"><SectionContent section={section} /></div>
            </details>
        </div>
    )
}

function SectionContent({ section }: { section: RuleSection }) {
    return (
        <div className="w-full min-w-0 space-y-3 text-sm sm:text-base">
            {section.subtitle && <p className="font-semibold">{section.subtitle}</p>}
            {groupContent(section.content).map((item, index) => {
                if (Array.isArray(item)) return <RuleList key={index} rules={item} sectionPage={section.page} />
                if (item.type === 'table') return <RuleContentTable key={index} table={item} sectionPage={section.page} />
                return (
                    <p key={index} className={item.role === 'requirement' ? '' : 'text-gray-600'}>
                        <LinkedText text={item.text} links={item.links} />
                        <ContentPageReference item={item} sectionPage={section.page} />
                    </p>
                )
            })}
            {section.sections.map((child) => (
                <div key={child.id} className={child.image ? '' : 'space-y-2 border-l-2 border-accent pl-3'}>
                    {/* A picture already shows its own title */}
                    <h3 className={child.image ? 'sr-only' : 'font-bold'}>
                        {child.number && `${child.number} `}{child.title}
                        {child.page !== section.page && <> <PageReference page={child.page} /></>}
                    </h3>
                    {child.fromImage && !child.image && !section.fromImage && (
                        <p className="text-xs text-gray-500">Transcribed from an image in the PDF</p>
                    )}
                    <SectionBody section={child} />
                </div>
            ))}
        </div>
    )
}

/** Short enough to keep a whole sheet on screen */
export const RULE_SHEET_HEIGHT = 'min(36rem, 70vh)'

/** One section filling its container like a sheet of paper: the title stays in place while the rules scroll beneath it */
export default function TrackRulesSection({ section }: { section: RuleSection }) {
    return (
        <div className="flex h-full w-full flex-col bg-white">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-gray-300 bg-panel px-4 py-2">
                <h2 className="min-w-0 flex-1 text-base font-bold text-accent sm:text-lg">
                    {section.number && `${section.number} `}{section.title}
                </h2>
                <PageReference page={section.page} />
            </div>
            {/* Focusable so it can be scrolled with the keyboard */}
            <div tabIndex={0} role="region" aria-label={`${section.title} rules`} className="min-h-0 overflow-y-auto px-4 py-3">
                {section.fromImage && !section.image && (
                    <ContentWithIcon icon="fa-solid fa-image" className="text-xs text-gray-500">Transcribed from an image in the PDF</ContentWithIcon>
                )}
                <SectionBody section={section} />
            </div>
        </div>
    )
}
