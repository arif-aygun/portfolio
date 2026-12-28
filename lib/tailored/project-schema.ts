import { z } from 'zod';
import { localized, text } from './fields';

/** Categories that have their own card style on the home page. */
export const CATEGORIES = ['Algorithms', 'Full Stack', 'Systems', 'Web3', 'Desktop', 'Mobile', 'Backend'] as const;

const workItems = z.array(text(180)).min(1).max(3);

// Only https: these addresses become links on public pages.
const link = (what: string) => z.url({ protocol: /^https$/ }).max(300).describe(`https address of ${what}. Leave out if there is none.`);

const required = {
    title: text(60).describe('Project name. The same in both languages.'),
    category: z.enum(CATEGORIES),
    summary: localized(80).describe('One short sentence on what it is, in each language.'),
    description: localized(400).describe('2-3 sentences on what it does and how it works, in each language.'),
    tags: z.array(text(30)).min(1).max(6).describe('Main technologies, most important first.'),
    team: z.boolean().describe('True for a team project. Its work items then list only the part the user did.'),
    problem: localized(240).describe('The problem it solves. Not shown on a page.'),
    work: z.strictObject({ tr: workItems, en: workItems })
        .refine(work => work.tr.length === work.en.length, 'Both languages need the same number of work items')
        .describe('1-3 short items in first person past tense on what the user did, in each language.'),
};

const optional = {
    context: localized(120).describe('Line under the name, such as team size, role and dates: "Team of 3 · Backend · Feb – May 2026".'),
    status: localized(60).describe('Current state, such as "In closed beta".'),
    liveUrl: link('the site or product page'),
    videoUrl: link('a product video'),
    codeUrl: link('the public source code'),
    downloadUrl: link('a download'),
};

const placement = z.enum(['applications', 'home']);
const PLACEMENT_HELP = '"applications": only on application pages. "home": also a card on the public home page. '
    + 'Use "home" only when the user asks for it.';

const addFields = {
    ...required,
    context: optional.context.optional(),
    status: optional.status.optional(),
    liveUrl: optional.liveUrl.optional(),
    videoUrl: optional.videoUrl.optional(),
    codeUrl: optional.codeUrl.optional(),
    downloadUrl: optional.downloadUrl.optional(),
};

export const addProjectInputSchema = z.strictObject({
    ...addFields,
    placement: placement.default('applications').describe(PLACEMENT_HELP),
});

const projectId = z.string().describe('A project id from list_projects.');

export const updateProjectInputSchema = z.strictObject({
    ...required,
    context: optional.context.nullable(),
    status: optional.status.nullable(),
    liveUrl: optional.liveUrl.nullable(),
    videoUrl: optional.videoUrl.nullable(),
    codeUrl: optional.codeUrl.nullable(),
    downloadUrl: optional.downloadUrl.nullable(),
    // No default here: it would move the project whenever something else is changed.
    placement: placement.describe(PLACEMENT_HELP),
}).partial().extend({ projectId });

export const visibilityInputSchema = z.strictObject({
    projectId,
    hidden: z.boolean().describe('True hides the project everywhere, false shows it again.'),
});

const savedProjectSchema = z.strictObject({
    ...addFields,
    placement,
    /** Permanent key used by application pages. */
    id: z.string(),
    createdAt: z.iso.datetime(),
});

/** Everything the connector changed about the project list, kept in one record. */
export const catalogRecordSchema = z.strictObject({
    version: z.literal(1),
    projects: z.array(savedProjectSchema),
    /** Hidden project ids, built-in ones included. */
    hidden: z.array(z.string()),
});

export type AddProjectInput = z.infer<typeof addProjectInputSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectInputSchema>;
export type SavedProject = z.infer<typeof savedProjectSchema>;
export type CatalogRecord = z.infer<typeof catalogRecordSchema>;
