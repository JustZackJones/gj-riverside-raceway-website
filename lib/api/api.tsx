import HTTP from "@/lib/api/http";
import Logger from "@/lib/utils/logger";
import type { EventResultsByRound, LapClubTrackStandings, TrackEvent, TrackRuleSet, TrackRuleSetSummary, YoutubeLiveStatus } from "@/lib/api/types";

export default class API {
    static logger: Logger = new Logger('API');

    static BASE_URL = '/api/'

    static route(route: string) {
        return `${API.BASE_URL}${route}`
    }

    static eventRoute(route: string = '') {
        if (route && !route.startsWith('/')) route = `/${route}`;
        return API.route(`events${route}`)
    }

    static async checkIfStreamIsLive() {
        const route = API.route('youtube/live')
        API.logger.info(`Checking if YouTube stream is live... ${route}`);
        return await HTTP.GET<YoutubeLiveStatus>(route)
    }

    static async getEvents() {
        const route = API.eventRoute()
        API.logger.info(`Fetching events from API... ${route}`);
        return await HTTP.GET<TrackEvent[]>(route)
    }

    static async getUpcomingEvents(includeCancelled: boolean = false, limit: number = 4) {
        const route = API.eventRoute(`upcoming?includeCancelled=${includeCancelled}&limit=${limit}`)
        API.logger.info(`Fetching upcoming events from API... ${route}`);
        return await HTTP.GET<TrackEvent[]>(route)
    }

    static async getPreviousEvents(includeCancelled: boolean = false, limit?: number) {
        let route = API.eventRoute(`previous?includeCancelled=${includeCancelled}`)
        if (typeof limit === 'number') {
            route = `${route}&limit=${limit}`
        }
        API.logger.info(`Fetching previous events from API... ${route}`);
        return await HTTP.GET<TrackEvent[]>(route)
    }

    static async getEventResults(eventId: number) {
        const route = API.eventRoute(`results/${eventId}`)
        API.logger.info(`Fetching event results from API... ${route}`);
        return await HTTP.GET<EventResultsByRound>(route)
    }

    static async getLapClubs() {
        const route = API.route('lap-clubs')
        API.logger.info(`Fetching lap clubs from API... ${route}`);
        return await HTTP.GET<LapClubTrackStandings[]>(route)
    }

    static async getTrackRuleSets() {
        const route = API.route('rules')
        API.logger.info(`Fetching track rule sets from API... ${route}`);
        return await HTTP.GET<TrackRuleSetSummary[]>(route)
    }

    static async getTrackRuleSet(id: string) {
        const route = API.route(`rules/${id}`)
        API.logger.info(`Fetching track rule set from API... ${route}`);
        return await HTTP.GET<TrackRuleSet>(route)
    }

    static trackRuleSetPdfRoute(id: string) {
        return API.route(`rules/${id}/pdf`)
    }
}