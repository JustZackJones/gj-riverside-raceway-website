import ApiClient from '@/lib/utils/api.client'

export default abstract class GoogleApiClient extends ApiClient {
    baseUrl(path?: string) {
        return 'https://www.googleapis.com/' + (path ?? "")
    }
}