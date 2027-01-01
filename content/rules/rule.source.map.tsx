
export type TrackRuleSource = {
    pdfFilename: string;
    jsonFilename?: string;
    active: boolean;
    default: boolean;

};
export const TrackRulesSourceMap = {
    "General Indoor Carpet Track Rules": {
        pdfFilename: "pdfs/General Track Rules 2027 (Indoor Carpet).pdf",
        active: true,
        default: true
    },
    "Carpet On Road Track Rules": {
        pdfFilename: "pdfs/On-road Rules 2027.pdf",
        active: true,
        default: false
    },
    "Carpet Oval Track Rules": {
        pdfFilename: "pdfs/Carpet Oval Rules 2027 (Winter&Spring) Revised 1.pdf",
        active: true,
        default: false
    }
} satisfies Record<string, TrackRuleSource>;
