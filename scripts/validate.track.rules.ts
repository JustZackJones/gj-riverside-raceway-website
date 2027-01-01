/**
 * Checks the track rule JSON against the schema, the source map, and the original PDFs.
 * Usage: npm run rules:validate
 *
 * The PDF comparison needs `pdftotext` (ships with Git for Windows, otherwise install poppler or xpdf).
 * It is skipped with a warning when unavailable. Exits with code 1 when any error is found.
 */
import { execFileSync } from 'child_process';
import { existsSync, readdirSync, readFileSync } from 'fs';
import path from 'path';
import { TrackRulesSourceMap, TrackRuleSource } from '../content/rules/rule.source.map';
import { ruleIcons } from '../content/rules/rule.icons';
import { RuleContent, RuleSection, RuleSetDocument, validateRuleSet } from '../content/rules/rule.schema';

const RULES_DIR = path.join(__dirname, '..', 'content', 'rules');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const PDFTOTEXT = ['pdftotext', 'C:\\Program Files\\Git\\mingw64\\bin\\pdftotext.exe'];

const sources = Object.entries<TrackRuleSource>(TrackRulesSourceMap);
const classIds = new Set<string>();
const usedImages = new Set<string>();
let readableCount = 0;
let errorCount = 0;

function error(message: string) { errorCount++; console.error(`  ERROR  ${message}`); }
function warn(message: string) { console.warn(`  WARN   ${message}`); }

/**
 * Whitespace, zero-width characters, and bullet glyphs carry no meaning when comparing text.
 * Word stores its bullets in the private use area, and some PDFs join letters like "fi" into one character.
 */
function normalize(text: string): string {
    return text
        .replace(/[\uFB00-\uFB06]/g, (ligature) => ligature.normalize('NFKC'))
        .replace(/[\s\u200B-\u200D\uFEFF\u00AD\uE000-\uF8FF■□▪▫●○•◦‣⁃➢➤✓]/g, '');
}

/** @returns the text of each page, or null when pdftotext isn't available */
function readPdfPages(pdfPath: string): string[] | null {
    for (const command of PDFTOTEXT) {
        try {
            const output = execFileSync(command, ['-enc', 'UTF-8', pdfPath, '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
            return output.split('\f').slice(0, -1);
        } catch (e) {
            if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
        }
    }
    return null;
}

type SourceText = { text: string; page: number; pageEnd: number; label: string; table?: RuleContent; isHeader?: boolean };

/** Every piece of text in document order, leaving out pictures since they have no text layer */
function collectText(sections: RuleSection[]): SourceText[] {
    const collected: SourceText[] = [];

    function add(label: string, page: number, pageEnd: number | undefined, ...parts: (string | null)[]) {
        const text = normalize(parts.filter(Boolean).join(''));
        if (text) collected.push({ text, page, pageEnd: pageEnd ?? page, label });
    }
    function addContent(item: RuleContent, label: string) {
        if (item.type === 'rule') {
            add(item.id, item.page, item.pageEnd, item.number, item.text);
            item.rules?.forEach((rule) => addContent(rule, rule.id));
        } else if (item.type === 'text') {
            add(label, item.page, item.pageEnd, item.text);
        } else {
            add(`${label} caption`, item.page, item.pageEnd, item.caption);
            // A cell may be on any page the table covers
            [item.headers, ...item.rows].forEach((row, rowIndex) => row.map(normalize).forEach((text, index) => {
                if (text) collected.push({ text, page: item.page, pageEnd: item.pageEnd ?? item.page, label: `${label} cell "${row[index]}"`, table: item, isHeader: rowIndex === 0 });
            }));
        }
    }
    function addSection(section: RuleSection) {
        if (section.fromImage) return warn(`section "${section.id}" comes from a picture, check it by eye`);
        add(`${section.id} title`, section.page, undefined, section.number, section.title);
        add(`${section.id} subtitle`, section.page, undefined, section.subtitle);
        section.content.forEach((item, index) => addContent(item, `${section.id} content[${index}]`));
        section.sections.forEach(addSection);
    }
    sections.forEach(addSection);
    return collected;
}

/** Removes one copy of each header/footer line from a page */
function removeRunningText(pageText: string, runningText: string[]): string {
    const lines = pageText.split(/\r?\n/).map(normalize).filter(Boolean);
    const running = runningText.map(normalize).sort((a, b) => b.length - a.length);
    // Something as short as a page number must be a line of its own, so "1" can't be taken out of "10 mm"
    for (const line of running.filter((line) => line.length <= 3)) {
        const at = lines.lastIndexOf(line);
        if (at >= 0) lines.splice(at, 1);
    }
    // Longer ones can share a line with other text. Longest first, so "Page 1" can't be taken out of "Page 10".
    let text = lines.join('');
    for (const line of running.filter((line) => line.length > 3)) {
        const at = text.lastIndexOf(line);
        if (at >= 0) text = text.slice(0, at) + text.slice(at + line.length);
    }
    return text;
}

/** Confirms all JSON text is in the PDF on the page it claims, and that no PDF text was left out */
function compareWithPdf(ruleSet: RuleSetDocument, pages: string[]) {
    const pageTexts = pages.map((pageText, index) => {
        if (!normalize(pageText)) warn(`page ${index + 1} has no text layer, check it by eye`);
        return removeRunningText(pageText, ruleSet.document.runningText);
    });
    const pageStarts = pageTexts.map((_, index) => pageTexts.slice(0, index).join('').length);
    let remaining = pageTexts.join('');

    /** Takes text out of what remains, returning where it was or -1 */
    function claim(text: string, page: number, pageEnd: number): number {
        const start = remaining.indexOf(text, pageStarts[page - 1]);
        if (start < 0 || start + text.length > (pageStarts[pageEnd] ?? remaining.length)) return -1;
        remaining = remaining.slice(0, start) + '\0'.repeat(text.length) + remaining.slice(start + text.length);
        return start;
    }

    const items = collectText(ruleSet.sections).filter(({ page, pageEnd }) => pageTexts.slice(page - 1, pageEnd).some(Boolean));
    const positions = new Map<SourceText, number>();
    // Longest first, so a short table cell like "5" can't match inside a longer rule
    for (const item of [...items].sort((a, b) => b.text.length - a.text.length)) {
        const start = claim(item.text, item.page, item.pageEnd);
        if (start >= 0) {
            positions.set(item, start);
        } else if (item.table && items.some((other) => other !== item && other.table === item.table && other.text === item.text && positions.has(other))) {
            warn(`${item.label}: is in the JSON more often than in the PDF, which is only right for a merged cell`);
        } else {
            error(`${item.label}: text does not match the PDF on page ${item.page}${item.pageEnd > item.page ? `-${item.pageEnd}` : ''}`);
        }
    }

    // Table cells are left out, since a PDF may store them by column
    let previousStart = 0;
    for (const item of items) {
        const start = positions.get(item);
        if (start === undefined || item.table) continue;
        if (start < previousStart) warn(`${item.label}: appears earlier in the PDF's text than the item before it, check the order`);
        previousStart = start;
    }

    // A table's header row can be printed again on each page it continues onto
    for (const item of items.filter((item) => item.isHeader)) {
        for (let page = item.page + 1; page <= item.pageEnd; page++) claim(item.text, page, page);
    }

    pageStarts.forEach((start, index) => {
        // Bullets typed as ordinary characters are all that may be left
        const leftovers = remaining.slice(start, pageStarts[index + 1]).split(/\0+/).filter((text) => text && !/^[-–*·o]$/.test(text));
        leftovers.forEach((text) => error(`page ${index + 1}: PDF text is not in the JSON: "${text}"`));
    });
}

function checkSourceMap() {
    console.log('rule.source.map.tsx');
    const ids = sources.map(([, source]) => source.id);
    if (new Set(ids).size !== ids.length) error('rule set ids are not unique');

    const defaults = sources.filter(([, source]) => source.default);
    if (defaults.length !== 1) error(`expected exactly one default rule set, found ${defaults.length}`);
    defaults.filter(([, source]) => !source.active).forEach(([title]) => error(`the default "${title}" is not active`));

    for (const [title, { sourceUrl }] of sources) {
        if (sourceUrl === null) warn(`"${title}" has no sourceUrl (Facebook post)`);
        else if (!/^https:\/\/\S+$/.test(sourceUrl)) error(`"${title}" has an invalid sourceUrl`);
    }

    const registered = sources.flatMap(([, source]) => [source.pdfFilename, source.jsonFilename]);
    for (const folder of ['pdfs', 'json']) {
        readdirSync(path.join(RULES_DIR, folder))
            .map((file) => `${folder}/${file}`)
            .filter((file) => /\.(pdf|json)$/i.test(file) && !registered.includes(file))
            .forEach((file) => error(`${file} is not in the source map`));
    }
}

function checkImages(sections: RuleSection[]) {
    for (const { id, image, sections: children } of sections) {
        if (image) usedImages.add(image.src);
        if (image && !existsSync(path.join(PUBLIC_DIR, image.src))) error(`${id}: public${image.src} does not exist`);
        checkImages(children);
    }
}

function checkRuleSet(title: string, source: TrackRuleSource) {
    console.log(`\n${title} (${source.jsonFilename})`);
    const jsonPath = path.join(RULES_DIR, source.jsonFilename);
    const pdfPath = path.join(RULES_DIR, source.pdfFilename);
    if (!existsSync(pdfPath)) return error(`${source.pdfFilename} does not exist`);
    if (!existsSync(jsonPath)) return error(`${source.jsonFilename} does not exist`);

    let data: unknown;
    try {
        data = JSON.parse(readFileSync(jsonPath, 'utf8'));
    } catch (e) {
        return error(`not valid JSON: ${(e as Error).message}`);
    }
    const schemaErrors = validateRuleSet(data);
    if (schemaErrors.length > 0) return schemaErrors.forEach(error);

    const ruleSet = data as RuleSetDocument;
    readableCount++;
    checkImages(ruleSet.sections);
    // A rule set with a single section has no class tabs, so it needs no icons
    if (ruleSet.sections.length > 1) ruleSet.sections.forEach((section) => classIds.add(section.id));
    if (ruleSet.id !== source.id) error(`id "${ruleSet.id}" does not match the source map id "${source.id}"`);
    if (ruleSet.source.pdfFilename !== path.basename(source.pdfFilename)) error('source.pdfFilename does not match the source map');

    const pages = readPdfPages(pdfPath);
    if (!pages) {
        warn('pdftotext was not found, so the page count and wording were NOT compared with the PDF');
    } else if (pages.length !== ruleSet.source.pageCount) {
        error(`source.pageCount is ${ruleSet.source.pageCount} but the PDF has ${pages.length} pages`);
    } else {
        compareWithPdf(ruleSet, pages);
    }
    ruleSet.reviewNotes.forEach((note) => console.log(`  REVIEW [${note.kind}] page ${note.page}${note.target ? `, ${note.target}` : ''}: ${note.message}`));
}

function checkIcons() {
    console.log('\nrule.icons.tsx');
    for (const id of classIds) if (!ruleIcons[id]) warn(`"${id}" has no icon, a generic car is shown`);
    for (const [id, icon] of Object.entries(ruleIcons)) {
        if (!icon) continue;
        if (!existsSync(path.join(PUBLIC_DIR, icon.src))) error(`${id}: public${icon.src} does not exist`);
        if (!/^(Public domain|CC0( 1\.0)?|CC BY \d\.\d)$/.test(icon.license)) error(`${id}: license "${icon.license}" is not public domain, CC0, or CC BY`);
        if (icon.license.startsWith('CC BY') && !icon.licenseUrl) error(`${id}: CC BY needs a licenseUrl`);
        if (!icon.title.trim() || !icon.creator.trim() || !/^https:\/\//.test(icon.sourceUrl)) error(`${id}: title, creator, and sourceUrl are required`);
    }
}

/** Finds what earlier imports left behind */
function checkLeftovers() {
    console.log('\nLeftover files');
    // A rule set that couldn't be read would make everything it uses look unused
    if (readableCount !== sources.length) return warn('not checked, since not every rule set could be read. Do not delete anything yet.');

    for (const [id, icon] of Object.entries(ruleIcons)) {
        if (!classIds.has(id)) error(`rule.icons.tsx: "${id}" is not a class in any rule set, remove it`);
        else if (icon) usedImages.add(icon.src);
    }
    for (const folder of ['/images/rules', '/images/rules/icons']) {
        readdirSync(path.join(PUBLIC_DIR, folder), { withFileTypes: true })
            .filter((file) => file.isFile() && !usedImages.has(`${folder}/${file.name}`))
            .forEach((file) => error(`public${folder}/${file.name} is not used by any rule set, delete it`));
    }
}

checkSourceMap();
sources.forEach(([title, source]) => checkRuleSet(title, source));
checkIcons();
checkLeftovers();
console.log(errorCount > 0 ? `\nFailed with ${errorCount} error(s)` : '\nAll rule sets are valid');
process.exitCode = errorCount > 0 ? 1 : 0;
