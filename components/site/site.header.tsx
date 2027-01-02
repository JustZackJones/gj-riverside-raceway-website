import Image from 'next/image'
import Link from 'next/link'
import { header } from '@/content/content'

export default function SiteHeader() {
    return (
        <div className="z-50 flex w-full items-center justify-center gap-4 bg-white p-4 shadow-[0_8px_16px_-8px_rgba(0,0,0,0.15)]">
            {header.logo.map((logo) => (
                <Link href="/" key={logo.src} className="min-w-0">
                    <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} />
                </Link>
            ))}
        </div>
    )
}
