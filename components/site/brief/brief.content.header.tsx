import { ReactNode } from 'react'

export default function BriefContentHeader({ icon, children }: { icon: string, children?: ReactNode }) {
    return (
        <h1 className="w-full text-2xl font-bold underline">
            <i className={`${icon} mr-4`}></i>{children}
        </h1>
    )
}
