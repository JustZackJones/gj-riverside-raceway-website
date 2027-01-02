import { useEffect, useRef, useState } from 'react'

/**
 * Loads data when a component mounts, and again whenever the key changes. A response is ignored if the key has changed since.
 * @param key Identifies what is being loaded, like "rules/carpet-oval". Nothing is loaded while it's null.
 * @returns The data, which is null until something loads or if loading fails. While a new key is loading it's still the
 * previous key's data, so check isLoading first unless the old data is worth showing.
 */
export default function useApi<T>(key: string | null, load: () => Promise<T>): { data: T | null, isLoading: boolean } {
    const [result, setResult] = useState<{ key: string | null, data: T | null }>({ key: null, data: null })
    const loadRef = useRef(load)
    loadRef.current = load

    useEffect(() => {
        if (key === null) return

        let isCurrent = true
        loadRef.current()
            .then((data) => { if (isCurrent) setResult({ key, data }) })
            .catch((error) => {
                console.error(`Failed to load ${key}:`, error)
                if (isCurrent) setResult({ key, data: null })
            })
        return () => { isCurrent = false }
    }, [key])

    if (key === null) return { data: null, isLoading: false }
    return { data: result.data, isLoading: result.key !== key }
}
