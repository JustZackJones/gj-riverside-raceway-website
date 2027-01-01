/**
 * Canonical JSON format for the track rule sets in content/rules/json/.
 *
 * This file is the ONLY definition of the format. The import skill (.claude/skills/import-track-rules),
 * the validation script (npm run rules:validate), the API and the frontend all rely on it.
 *
 * Conventions:
 *  - Array order is document order. Nothing re-sorts sections, content, or table rows.
 *  - All text is the PDF's exact wording. Only line wraps are joined; bullet glyphs are not stored.
 *  - `page` is the 1-based page position in the PDF file, not a page number printed on the page.
 *  - Required-but-unknown values are null, never guessed.
 *  - The display name, source URL, and active/default flags live in rule.source.map.tsx, not in the JSON.
 */
export const RULE_SCHEMA_VERSION = 1;

/** A hyperlink embedded in the PDF. `text` must appear verbatim in the text it belongs to. */
export type RuleLink = { text: string; url: string };

/** One rule (one bullet or numbered entry). Sub-bullets go in `rules`. */
export type RuleItem = {
    type: 'rule';
    /** Unique within the document: "<section id>.<position>", ex: "gt12.3" or "gt12.3.1" */
    id: string;
    /** Exactly as printed, ex: "4.2.1" or "a)". Null when the source uses plain bullets. */
    number: string | null;
    text: string;
    page: number;
    /** Only when the rule continues onto a later page */
    pageEnd?: number;
    links?: RuleLink[];
    rules?: RuleItem[];
};

/**
 * What a non-rule paragraph is:
 *  - requirement: binding prose that is not a list entry
 *  - administrative: notices about the document or the track's rights
 *  - explanatory / example / note: supporting material
 *  - other: meaningful content that fits nothing else (add a review note as well)
 */
export const RULE_TEXT_ROLES = ['requirement', 'administrative', 'explanatory', 'example', 'note', 'other'] as const;
export type RuleTextRole = typeof RULE_TEXT_ROLES[number];

export type RuleText = {
    type: 'text';
    role: RuleTextRole;
    text: string;
    page: number;
    pageEnd?: number;
    links?: RuleLink[];
};

/** Every row must have the same number of cells as `headers`. Empty cells are "". */
export type RuleTable = {
    type: 'table';
    caption: string | null;
    headers: string[];
    rows: string[][];
    page: number;
    pageEnd?: number;
};

export type RuleContent = RuleItem | RuleText | RuleTable;

/** A picture extracted from the PDF, saved under public/images/rules/. `src` is its URL on the site. */
export type RuleImage = { src: string; width: number; height: number };

/** A heading and everything beneath it, usually a race class. `content` renders before `sections`. */
export type RuleSection = {
    /** Lowercase kebab-case, unique within the document */
    id: string;
    /** Heading number exactly as printed, or null */
    number: string | null;
    title: string;
    subtitle: string | null;
    page: number;
    /** True when transcribed from a picture, so it will not appear in the PDF's text layer */
    fromImage?: boolean;
    /** The picture itself. Shown in place of the transcription, which stays available as text. Needs `fromImage`. */
    image?: RuleImage;
    content: RuleContent[];
    sections: RuleSection[];
};

/**
 * Something a human needs to check.
 *  - extraction: the reading itself is uncertain. Shown to visitors next to the PDF link.
 *  - source: read correctly, but the PDF is ambiguous, incomplete, or contradictory. For administrators only.
 */
export type RuleReviewNote = {
    kind: 'extraction' | 'source';
    page: number;
    /** Section or rule id this is about, or null for the whole document */
    target: string | null;
    message: string;
};

export type RuleSetDocument = {
    schemaVersion: typeof RULE_SCHEMA_VERSION;
    /** Same id as the rule.source.map.tsx entry */
    id: string;
    document: {
        /** As printed in the document */
        title: string;
        /** ex: "2027 (Winter/Spring)" */
        edition: string | null;
        /** ex: "Revised 1" */
        revision: string | null;
        /** ISO dates, YYYY-MM-DD */
        effectiveDate: string | null;
        publishedDate: string | null;
        /** Repeated page header/footer lines, recorded once here rather than in every section */
        runningText: string[];
    };
    source: { pdfFilename: string; pageCount: number };
    sections: RuleSection[];
    reviewNotes: RuleReviewNote[];
};

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Validates parsed JSON against the format above.
 * @returns a list of problems, empty when the document is valid
 */
export function validateRuleSet(data: unknown): string[] {
    const errors: string[] = [];
    const ids = new Set<string>();
    let pageCount = Infinity;

    const isObject = (value: unknown): value is Record<string, unknown> =>
        typeof value === 'object' && value !== null && !Array.isArray(value);

    function object(value: unknown, path: string, required: string[], optional: string[] = []): value is Record<string, unknown> {
        if (!isObject(value)) { errors.push(`${path}: must be an object`); return false; }
        for (const key of required) if (!(key in value)) errors.push(`${path}.${key}: is missing`);
        for (const key of Object.keys(value)) {
            if (!required.includes(key) && !optional.includes(key)) errors.push(`${path}.${key}: is not part of the schema`);
        }
        return true;
    }
    function list(value: unknown, path: string, each: (item: unknown, path: string) => void) {
        if (!Array.isArray(value)) errors.push(`${path}: must be an array`);
        else value.forEach((item, index) => each(item, `${path}[${index}]`));
    }
    function text(value: unknown, path: string) {
        if (typeof value !== 'string' || !value.trim()) errors.push(`${path}: must be non-empty text`);
        else if (value !== value.trim() || /[\u200B-\u200D\uFEFF\r\n\t]/.test(value)) {
            errors.push(`${path}: has stray whitespace, line breaks, or zero-width characters`);
        }
    }
    function nullableText(value: unknown, path: string) { if (value !== null) text(value, path); }
    function oneOf(value: unknown, path: string, allowed: readonly string[]) {
        if (!allowed.includes(value as string)) errors.push(`${path}: must be one of ${allowed.join(', ')}`);
    }
    function date(value: unknown, path: string) {
        if (value === null) return;
        const parsed = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : null;
        if (!parsed || isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
            errors.push(`${path}: must be a real YYYY-MM-DD date or null`);
        }
    }
    function page(value: unknown, path: string) {
        if (!Number.isInteger(value) || (value as number) < 1 || (value as number) > pageCount) {
            errors.push(`${path}: must be a page number from 1 to ${pageCount}`);
        }
    }
    function pages(value: Record<string, unknown>, path: string) {
        page(value.page, `${path}.page`);
        if (value.pageEnd === undefined) return;
        page(value.pageEnd, `${path}.pageEnd`);
        if ((value.pageEnd as number) <= (value.page as number)) errors.push(`${path}.pageEnd: must be after page`);
    }
    function uniqueId(value: unknown, path: string) {
        text(value, path);
        if (ids.has(value as string)) errors.push(`${path}: duplicate id "${value}"`);
        ids.add(value as string);
    }
    function links(value: Record<string, unknown>, path: string) {
        if (value.links === undefined) return;
        list(value.links, `${path}.links`, (link, linkPath) => {
            if (!object(link, linkPath, ['text', 'url'])) return;
            text(link.text, `${linkPath}.text`);
            if (!String(value.text).includes(String(link.text))) errors.push(`${linkPath}.text: does not appear in the linked text`);
            if (!/^https?:\/\/\S+$/.test(String(link.url))) errors.push(`${linkPath}.url: must be an http(s) URL`);
        });
    }
    function rule(value: unknown, path: string) {
        if (!object(value, path, ['type', 'id', 'number', 'text', 'page'], ['pageEnd', 'links', 'rules'])) return;
        oneOf(value.type, `${path}.type`, ['rule']);
        uniqueId(value.id, `${path}.id`);
        nullableText(value.number, `${path}.number`);
        text(value.text, `${path}.text`);
        pages(value, path);
        links(value, path);
        if (value.rules !== undefined) list(value.rules, `${path}.rules`, rule);
    }
    function content(value: unknown, path: string) {
        const type = isObject(value) ? value.type : undefined;
        if (type === 'rule') {
            rule(value, path);
        } else if (type === 'text') {
            if (!object(value, path, ['type', 'role', 'text', 'page'], ['pageEnd', 'links'])) return;
            oneOf(value.role, `${path}.role`, RULE_TEXT_ROLES);
            text(value.text, `${path}.text`);
            pages(value, path);
            links(value, path);
        } else if (type === 'table') {
            if (!object(value, path, ['type', 'caption', 'headers', 'rows', 'page'], ['pageEnd'])) return;
            nullableText(value.caption, `${path}.caption`);
            const cell = (item: unknown, cellPath: string) => { if (item !== '') text(item, cellPath); };
            list(value.headers, `${path}.headers`, cell);
            list(value.rows, `${path}.rows`, (row, rowPath) => {
                list(row, rowPath, cell);
                if (Array.isArray(row) && Array.isArray(value.headers) && row.length !== value.headers.length) {
                    errors.push(`${rowPath}: has ${row.length} cells but there are ${value.headers.length} headers`);
                }
            });
            pages(value, path);
        } else {
            errors.push(`${path}.type: must be one of rule, text, table`);
        }
    }
    function section(value: unknown, path: string) {
        if (!object(value, path, ['id', 'number', 'title', 'subtitle', 'page', 'content', 'sections'], ['fromImage', 'image'])) return;
        uniqueId(value.id, `${path}.id`);
        if (!ID_PATTERN.test(String(value.id))) errors.push(`${path}.id: must be lowercase kebab-case`);
        nullableText(value.number, `${path}.number`);
        text(value.title, `${path}.title`);
        nullableText(value.subtitle, `${path}.subtitle`);
        page(value.page, `${path}.page`);
        if (value.fromImage !== undefined && typeof value.fromImage !== 'boolean') errors.push(`${path}.fromImage: must be true or false`);
        if (value.image !== undefined && object(value.image, `${path}.image`, ['src', 'width', 'height'])) {
            const { src, width, height } = value.image;
            if (value.fromImage !== true) errors.push(`${path}.image: needs fromImage to be true`);
            if (!/^\/images\/rules\/[\w.-]+\.(jpe?g|png|webp)$/i.test(String(src))) errors.push(`${path}.image.src: must be an image in /images/rules/`);
            for (const size of [width, height]) {
                if (!Number.isInteger(size) || (size as number) < 1) errors.push(`${path}.image: width and height must be positive whole numbers`);
            }
        }
        list(value.content, `${path}.content`, content);
        list(value.sections, `${path}.sections`, section);
    }

    if (!object(data, 'ruleSet', ['schemaVersion', 'id', 'document', 'source', 'sections', 'reviewNotes'])) return errors;
    if (data.schemaVersion !== RULE_SCHEMA_VERSION) errors.push(`schemaVersion: must be ${RULE_SCHEMA_VERSION}`);
    if (!ID_PATTERN.test(String(data.id))) errors.push('id: must be lowercase kebab-case');

    if (object(data.source, 'source', ['pdfFilename', 'pageCount'])) {
        text(data.source.pdfFilename, 'source.pdfFilename');
        if (Number.isInteger(data.source.pageCount) && (data.source.pageCount as number) > 0) pageCount = data.source.pageCount as number;
        else errors.push('source.pageCount: must be a positive whole number');
    }
    if (object(data.document, 'document', ['title', 'edition', 'revision', 'effectiveDate', 'publishedDate', 'runningText'])) {
        text(data.document.title, 'document.title');
        nullableText(data.document.edition, 'document.edition');
        nullableText(data.document.revision, 'document.revision');
        date(data.document.effectiveDate, 'document.effectiveDate');
        date(data.document.publishedDate, 'document.publishedDate');
        list(data.document.runningText, 'document.runningText', text);
    }
    list(data.sections, 'sections', section);
    if (Array.isArray(data.sections) && data.sections.length === 0) errors.push('sections: must not be empty');
    list(data.reviewNotes, 'reviewNotes', (note, path) => {
        if (!object(note, path, ['kind', 'page', 'target', 'message'])) return;
        oneOf(note.kind, `${path}.kind`, ['extraction', 'source']);
        page(note.page, `${path}.page`);
        text(note.message, `${path}.message`);
        if (note.target !== null && !ids.has(note.target as string)) errors.push(`${path}.target: no section or rule has id "${note.target}"`);
    });
    return errors;
}
