import { facebook } from '@/content/facebook'
import { youtube } from '@/content/youtube'
import { livetime } from '@/content/livetime'

export type Social = {
    name: string
    url: string
    /** The page or account the link goes to */
    handle: string
    description: string
    icon: string
    /** Background of the icon's tile */
    tileColor: string
    /** Background picture, and the part of it to keep in view */
    image: string
    imagePosition: string
    /** The same for the shorter cards on phones and tablets */
    shortImagePosition: string
    /** Tones down pictures with a lot of white, like screenshots */
    dimImage?: boolean
}

export const socials: Social[] = [
    {
        name: "Facebook",
        url: facebook.groupUrl,
        handle: facebook.groupName,
        description: "Track news and discussion",
        icon: "fa-brands fa-facebook-f",
        tileColor: "#1877f2",
        image: "/images/group-pics/01.03.2026.group.pic.jpeg",
        imagePosition: "50% 35%",
        shortImagePosition: "50% 22%",
    }, {
        name: "YouTube",
        url: youtube.getChannelLink(),
        handle: youtube.channelHandle,
        description: "Watch live and recorded racing",
        icon: "fa-brands fa-youtube",
        tileColor: "#ff0000",
        image: "/images/youtube-card-bg.png",
        imagePosition: "50% 100%",
        shortImagePosition: "50% 55%",
        dimImage: true,
    }, {
        name: "LiveTime RC",
        url: livetime.baseUrl,
        handle: livetime.trackName,
        description: "Live timing and race results",
        icon: "fa-solid fa-clock",
        tileColor: "#9f0712",
        image: "/images/jjs-raceway.png",
        imagePosition: "50% 0%",
        shortImagePosition: "50% 45%",
        dimImage: true,
    }
]
