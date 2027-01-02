import SocialCard from '@/components/site/socials/social.card'
import { socials } from '@/content/content'

export default function TrackSocialsContainer() {
    return (
        <section aria-label="Our pages on other sites"
            className="grid w-full max-w-[1100px] gap-px md:gap-4 lg:grid-cols-3">
            {socials.map((social) => (
                <SocialCard key={social.name} social={social} />
            ))}
        </section>
    )
}
