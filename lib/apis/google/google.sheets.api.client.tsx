import GoogleApiClient from '@/lib/apis/google/google.api.client'
import Logger from '@/lib/utils/logger'

export default class GoogleSheetsApiClient extends GoogleApiClient {
    static logger: Logger = new Logger('GoogleSheetsApiClient')
    
    baseUrl(path?: string) {
        return super.baseUrl("/v4/spreadsheets/" + (path ?? ""), "sheets")
    }

    async getSpreadSheetSheets(spreadsheetId: string) {
        const response = await this.get(`${spreadsheetId}`)
        if (!response.ok) {
            GoogleSheetsApiClient.logger.error('Unable to retrieve spreadsheet sheets:' + response.status)
            return null
        }
        const responseJson = await response.json()
        GoogleSheetsApiClient.logger.info(`Google Sheets API response with ${JSON.stringify(responseJson).length} chars`)
        return responseJson.sheets ?? null
    }
}