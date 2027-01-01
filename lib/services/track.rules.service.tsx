import { readFile } from 'fs/promises';
import path from 'path';
import Service from '@/lib/services/service';
import Logger from '@/lib/utils/logger';
import { TrackRulesSourceMap, TrackRuleSource } from '@/content/rules/rule.source.map';
import { RuleSetDocument, validateRuleSet } from '@/content/rules/rule.schema';

export type TrackRuleSetSummary = {
    id: string
    title: string
    default: boolean
}

export type TrackRuleSet = RuleSetDocument & {
    title: string
    sourceUrl: string | null
}

export default class TrackRulesService extends Service {
    static logger: Logger = new Logger('TrackRulesService')

    private static get activeSources(): [string, TrackRuleSource][] {
        return Object.entries<TrackRuleSource>(TrackRulesSourceMap).filter(([, source]) => source.active);
    }

    // Files are only ever resolved from the source map, a request can't supply a path
    private static findActive(id: string) {
        return this.activeSources.find(([, source]) => source.id === id);
    }

    private static readContentFile(filename: string) {
        return readFile(path.join(process.cwd(), 'content', 'rules', filename));
    }

    static getAvailable(): TrackRuleSetSummary[] {
        return this.activeSources.map(([title, source]) => ({ id: source.id, title, default: source.default }));
    }

    /** @returns null when the id isn't an active rule set. Throws when its JSON is missing or invalid. */
    static async getById(id: string): Promise<TrackRuleSet | null> {
        const match = this.findActive(id);
        if (!match) return null;
        const [title, source] = match;

        const data = JSON.parse((await this.readContentFile(source.jsonFilename)).toString('utf8'));
        const errors = validateRuleSet(data);
        if (errors.length > 0) throw new Error(`${source.jsonFilename} is invalid: ${errors.join('; ')}`);

        const ruleSet = data as RuleSetDocument;
        return {
            ...ruleSet,
            title,
            sourceUrl: source.sourceUrl,
            // Notes on the source document itself are for administrators, not visitors
            reviewNotes: ruleSet.reviewNotes.filter((note) => note.kind === 'extraction'),
        };
    }

    /** @returns null when the id isn't an active rule set. Throws when the PDF is missing. */
    static async getPdfById(id: string): Promise<{ filename: string, file: Buffer } | null> {
        const match = this.findActive(id);
        if (!match) return null;
        const { pdfFilename } = match[1];
        return { filename: path.basename(pdfFilename), file: await this.readContentFile(pdfFilename) };
    }
}
