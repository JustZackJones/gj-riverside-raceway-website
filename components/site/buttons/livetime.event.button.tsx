'use client'
import { Button } from '@/components/ui/ui'
import { ScheduleEvent } from '@/lib/utils/track.schedule.utils';

const LIVETIME_RED = "#ff0000";
export default function LiveTimeEventButton({event}: {event: ScheduleEvent}) {
    return (
        <Button
            icon="fa-solid fa-clock fa-xl"
            onClick={() => window.open(event!.link!, '_blank', 'noopener,noreferrer')}
            textColor={"#ffffff"}
            backgroundColor={LIVETIME_RED}
            borderColor={LIVETIME_RED}
            hoverTextColor={LIVETIME_RED}
            hoverBackgroundColor="rgba(255, 255, 255, 0.8)"
            hoverBorderColor={LIVETIME_RED}
            height={35}>
            Results on LiveTime RC
        </Button>
    )
}