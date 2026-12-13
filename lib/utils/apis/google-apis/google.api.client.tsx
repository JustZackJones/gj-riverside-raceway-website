import ApiClient from '@/lib/utils/apis/api.client'

export default abstract class GoogleApiClient extends ApiClient {
    
    protected apiKey: string
    constructor(apiKey: string) {
        super()
        this.apiKey = apiKey
    }

    baseUrl(path?: string, subdomain?: string) {
        return 'https://' + (subdomain ?? "www") + '.googleapis.com/' + (path ?? "")
    }

}