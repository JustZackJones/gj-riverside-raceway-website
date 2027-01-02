'use client'

import { ReactNode, useRef } from 'react'
import SectionCard from '@/components/site/section.card'
import { ContentWithIcon } from '@/components/ui/ui'
import { events, facebook, newHere, products } from '@/content/content'
import { getActiveRaceDays, getTrackDate, getWeekdayLabel } from '@/lib/utils/race.schedule'
import TimeUtils from '@/lib/utils/time'

function Tip({ icon, title, children }: { icon: string, title: string, children: ReactNode }) {
    return (
        <ContentWithIcon icon={icon}>
            <h3 className="font-semibold">{title}</h3>
            <div className="text-sm text-gray-600">{children}</div>
        </ContentWithIcon>
    )
}

/** A button that opens a pop-up with everything a first-timer needs to know */
export default function SiteNewHere({ className, iconClassName }: { className: string, iconClassName: string }) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const raceDays = getActiveRaceDays(getTrackDate(new Date(), events.timezone), events)
    const close = () => dialogRef.current?.close()

    return (<>
        <button type="button" aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()} className={className}>
            <i aria-hidden="true" className={`${newHere.icon} ${iconClassName}`} />{newHere.title}
        </button>
        {/* The card covers the whole dialog, so a tap on the dialog itself is a tap outside the card */}
        <dialog ref={dialogRef} aria-label={newHere.title} onClick={(event) => { if (event.target === event.currentTarget) close() }}
            className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-lg bg-white text-black backdrop:bg-black/70">
            {/* Stays in reach while the card scrolls, without taking up any space of its own */}
            <div className="sticky top-0 z-10 flex h-0 justify-end">
                <button type="button" aria-label="Close" onClick={close} className="flex h-12 w-12 shrink-0 items-center justify-center text-xl text-white">
                    <i aria-hidden="true" className="fa-solid fa-xmark" />
                </button>
            </div>
            {/* The dialog already has rounded corners, so the card's own corners and outline would show as a second edge */}
            <SectionCard title={newHere.title} icon={newHere.icon} className="rounded-none! border-0!" headerClassName="sticky top-0 z-[1] rounded-none! py-2">
                <div className="flex flex-col gap-3 p-3">
                    {newHere.tips.map(({ icon, title, text }) => <Tip key={title} icon={icon} title={title}>{text}</Tip>)}
                    <Tip icon="fa-solid fa-dollar-sign" title="What it costs">
                        <p>First class: {raceDays.map(({ weekday, profile }) => `$${profile.entry} ${getWeekdayLabel(weekday)}`).join(', ')}</p>
                        <p>Transponder: ${products.transponder.price}, required for racing</p>
                        <p>Practice: ${events.practice.entry}</p>
                    </Tip>
                    <Tip icon="fa-solid fa-clock" title="When to show up">
                        {raceDays.map(({ weekday, profile }) => (
                            <p key={weekday}>
                                {getWeekdayLabel(weekday)}: opens {TimeUtils.formatTimeFromString(profile.doorsOpen)}, register by {TimeUtils.formatTimeFromString(profile.registrationClose)}
                            </p>
                        ))}
                    </Tip>
                    <a href={facebook.primaryContactUrl} target="_blank" rel="noopener noreferrer"
                        className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent-bright px-4 font-semibold text-white">
                        <i aria-hidden="true" className="fa-brands fa-facebook-messenger text-lg" />Ask {facebook.primaryContactName} a question
                    </a>
                </div>
            </SectionCard>
        </dialog>
    </>)
}
