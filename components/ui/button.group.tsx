type ButtonGroupOption = {
    value: string
    label: string
    /** Full name for the tooltip and screen readers, when the label is shortened */
    title?: string
}

/** A row of joined buttons for picking one of a few options. Same height as a dropdown, so they can sit side by side. */
export default function ButtonGroup({ label, value, onChange, options, disabled = false }: {
    /** Describes the group to screen readers */
    label: string
    value: string
    onChange: (value: string) => void
    options: ButtonGroupOption[]
    disabled?: boolean
}) {
    return (
        <div role="group" aria-label={label} className="flex h-[42px] w-full divide-x divide-gray-300 overflow-hidden rounded border border-gray-300 bg-white">
            {options.map((option) => {
                const isSelected = option.value === value
                return (
                    <button
                        key={option.value}
                        type="button"
                        title={option.title}
                        aria-label={option.title}
                        aria-pressed={isSelected}
                        disabled={disabled}
                        onClick={() => onChange(option.value)}
                        className={`min-w-0 flex-1 cursor-pointer truncate px-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40`
                            + ` focus-visible:outline-2 focus-visible:-outline-offset-4 `
                            + (isSelected ? 'bg-red-800 font-semibold text-white' : 'text-gray-700 hover:bg-gray-100')}
                    >
                        {option.label}
                    </button>
                )
            })}
        </div>
    )
}
