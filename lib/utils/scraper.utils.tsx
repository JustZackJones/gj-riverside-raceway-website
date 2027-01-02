import { parse, HTMLElement } from 'node-html-parser';

const TIMEOUT_MS = 30 * 1000;

export class HttpError extends Error {
    /** @param retryAfter How many milliseconds the site asked to wait, or 0 */
    constructor(url: string, public status: number, public retryAfter: number) {
        super(`${url} responded with status ${status}`);
    }
}

export class ScraperUtils {
    static async scrapeAsHTML(url: string): Promise<HTMLElement> {
        const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' });
        if (!response.ok) {
            const retryAfterSeconds = Number(response.headers.get('retry-after')) || 0;
            throw new HttpError(url, response.status, retryAfterSeconds * 1000);
        }
        return parse(await response.text());
    }
}
