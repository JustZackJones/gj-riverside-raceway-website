'use client'
import { Button } from '@/components/ui/ui'
import { ScheduleEvent } from '@/lib/utils/track.schedule.utils';

const BUTTON_RED = "var(--color-accent-bright)";
export default function LiveTimeEventButton({event}: {event: ScheduleEvent}) {
    return (
        <Button
            icon="fa-solid fa-clock fa-xl"
            onClick={() => window.open(event!.link!, '_blank', 'noopener,noreferrer')}
            textColor={"#ffffff"}
            backgroundColor={BUTTON_RED}
            borderColor={BUTTON_RED}
            hoverTextColor={BUTTON_RED}
            hoverBackgroundColor="rgba(255, 255, 255, 0.8)"
            hoverBorderColor={BUTTON_RED}
            height={35}>
            Results on LiveTime RC
        </Button>
    )
}