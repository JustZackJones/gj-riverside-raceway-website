export type TrackRuleSource = {
    /** Stable identifier, used by the API & must match the `id` in the JSON file */
    id: string;
    /** Both paths are relative to content/rules/ */
    pdfFilename: string;
    jsonFilename: string;
    /** Facebook group post the PDF came from. Leave null until the real post URL is known. */
    sourceUrl: string | null;
    active: boolean;
    default: boolean;
};

// Keys are the names shown on the site. See .claude/skills/import-track-rules for adding or updating a rule set.
export const TrackRulesSourceMap = {
    "General Indoor Carpet Track Rules": {
        id: "general-indoor-carpet",
        pdfFilename: "pdfs/General Track Rules 2027 (Indoor Carpet).pdf",
        jsonFilename: "json/general-indoor-carpet.json",
        sourceUrl:"https://www.facebook.com/groups/961239392247400/permalink/1474242140947120",
        active: true,
        default: true
    },
    "Carpet Oval Track Rules": {
        id: "carpet-oval",
        pdfFilename: "pdfs/Carpet Oval Rules 2027 (Winter&Spring) Revised 1.pdf",
        jsonFilename: "json/carpet-oval.json",
        sourceUrl: "https://www.facebook.com/groups/961239392247400/permalink/1477947583909909",
        active: true,
        default: false
    },
    "Carpet On Road Track Rules": {
        id: "carpet-on-road",
        pdfFilename: "pdfs/On-road Rules 2027.pdf",
        jsonFilename: "json/carpet-on-road.json",
        sourceUrl: "https://www.facebook.com/groups/961239392247400/permalink/1483507003353967",
        active: true,
        default: false
    }
} satisfies Record<string, TrackRuleSource>;
