'use client'
import React, { useId, useState } from 'react';
import { Row } from '@/components/ui/ui';

interface ContentWithIconProps {
    children: React.ReactNode;
    icon: string;
    iconDescription?: string;
    className?: string;
    style?: React.CSSProperties;
}

export default function ContentWithIcon({ children, icon, iconDescription, className = '', style }: ContentWithIconProps) {
    const tooltipId = useId();
    const [showTooltip, setShowTooltip] = useState(false);
    return (
        <Row className={`flex items-center justify-between gap-2 w-full ${className}`} gap={1} style={style}>
            <span className="relative flex items-center justify-center w-6 h-6"
                onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)}>
                {iconDescription ? (
                    <>
                        <button type="button" className="flex items-center justify-center w-6 h-6 rounded focus-visible:outline"
                            aria-label={iconDescription} aria-describedby={showTooltip ? tooltipId : undefined}
                            onFocus={() => setShowTooltip(true)} onBlur={() => setShowTooltip(false)}
                            onClick={() => setShowTooltip(open => !open)}
                            onKeyDown={event => { if (event.key === 'Escape') setShowTooltip(false); }}>
                            <i className={icon} aria-hidden="true"/>
                        </button>
                        {showTooltip && <span id={tooltipId} role="tooltip"
                            className="absolute left-0 top-full z-50 mt-1 w-max max-w-64 rounded bg-black px-2 py-1 text-xs text-white shadow">
                            {iconDescription}
                        </span>}
                    </>
                ) : <i className={icon}/>}
            </span>
            <span className="flex-1">{children}</span>
        </Row>
    );
}
