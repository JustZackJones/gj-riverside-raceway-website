import Logger from '@/lib/utils/logger'

export default abstract class ApiClient {
    static logger: Logger = new Logger('ApiClient')

    abstract baseUrl(path?: string): string;

    private async request(method: string, url: string, options: RequestInit): Promise<any> {
        // Google API keys are sent in the URL, so keep them out of the logs
        const loggedUrl = url.replace(/([?&]key=)[^&#]*/gi, '$1REDACTED').replace(/^(.{200}).+$/, '$1...')
        ApiClient.logger.info(`${method}: ${loggedUrl}, Options:` + JSON.stringify(options))
        const response = await fetch(url, { ...options, method })
        ApiClient.logger.info(`${method}: ${loggedUrl} response status: ${response.status}`)
        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`)
        }

        return response
    }

    async get(path: string, headers?: Record<string, string>): Promise<any> {
        return this.request('GET', this.baseUrl(path), {
            headers: {
                'Content-Type': 'application/json',
                ...headers,
            },
            body: undefined,
        })
    }
    
    async post(path: string, body: any, headers?: Record<string, string>): Promise<any> {
        return this.request('POST', this.baseUrl(path), {
            headers: {
                'Content-Type': 'application/json',
                ...headers,
            },
            body: JSON.stringify(body),
        })
    }
}