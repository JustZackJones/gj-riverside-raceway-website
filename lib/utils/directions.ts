/**
 * A link that opens an address in the phone's own maps app, or undefined where a regular website link is the better choice:
 * on computers, and in Android browsers inside other apps (like Facebook's), which often can't open links to apps.
 */
export function getMapsAppUrl(address: string, userAgent: string): string | undefined {
    const destination = encodeURIComponent(address)
    if (/iPhone|iPad|iPod/i.test(userAgent)) return `https://maps.apple.com/?daddr=${destination}`
    const isInsideAnotherApp = /FBAN|FBAV|FB_IAB|Instagram|; wv\)/i.test(userAgent)
    if (/Android/i.test(userAgent) && !isInsideAnotherApp) return `geo:0,0?q=${destination}`
    return undefined
}
