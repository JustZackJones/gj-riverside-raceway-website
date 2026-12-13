export default abstract class ApiClient {
    abstract baseUrl(path?: string): string;

    private async request(method: string, url: string, options: RequestInit): Promise<any> {
        const response = await fetch(url, { ...options, method })

        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`)
        }

        return response.json()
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