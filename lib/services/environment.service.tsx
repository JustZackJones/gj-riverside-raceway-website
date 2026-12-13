import Service from '@/lib/services/service';

export default class EnvironmentService extends Service {
    static get nodeEnv() {
        return process.env.NODE_ENV;
    }

    static get googleApiKey(): string {
        return process.env.GOOGLE_API_KEY ?? '';
    }

    static get youtubeChannelId(): string {
        return process.env.YOUTUBE_CHANNEL_ID ?? '';
    }

    static get rulesGoogleSheetId(): string {
        return process.env.RULES_GOOGLE_SHEET_ID ?? '';
    }
}