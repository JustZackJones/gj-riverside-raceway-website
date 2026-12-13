import GoogleApiClient from '@/lib/utils/apis/google-apis/google.api.client'
import Logger from '@/lib/utils/logger'

export default class GoogleSheetsClient extends GoogleApiClient {
    static logger: Logger = new Logger('GoogleSheetsClient')
    
    baseUrl(path?: string) {
        return "https://sheets.googleapis.com/v4/spreadsheets/" + (path ?? "")
    }

    async getSpreadSheetSheets(spreadsheetId: string) {
        const response = await this.get(`${spreadsheetId}`)
        if (!response.ok) {
            GoogleSheetsClient.logger.error('Unable to retrieve spreadsheet sheets:' + response.status)
            return null
        }
        const responseJson = await response.json()
        GoogleSheetsClient.logger.info(`Google Sheets API response with ${JSON.stringify(responseJson).length} chars`)
        return responseJson.sheets ?? null
    }
}