import { z } from 'zod';

export const LANGS = ['tr', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export type Localized = Record<Lang, string>;

const text = (max: number) => z.string().trim().min(1).max(max);
const localized = (max: number) => z.strictObject({ tr: text(max), en: text(max) });

const workItems = z.array(text(180)).min(1).max(3);

const MIN_PROJECTS = 3;
const MAX_PROJECTS = 5;

const fields = {
    company: text(80).describe('Company name. Only used for the address and your own list.'),
    role: text(120).optional().describe('Position applied for, if known.'),
    defaultLang: z.enum(LANGS).describe('Language the page opens in: the language of the job ad.'),
    intro: localized(320).describe('Short greeting at the top of the page: 1-2 plain text sentences in each language.'),
    projectIds: z.array(z.string().min(1))
        .min(MIN_PROJECTS)
        .max(MAX_PROJECTS)
        .refine(ids => new Set(ids).size === ids.length, 'Each project can appear only once')
        .describe('3 to 5 project ids from list_projects, most relevant first.'),
    projectWork: z.record(z.string(), z.strictObject({ tr: workItems, en: workItems })).optional()
        .describe('Optional 1-3 short work items per chosen project id, in each language, that replace its general list on this page.'),
};

const slug = z.string().describe('The last part of the page address, such as ornek-sirket-k7d2mx.');

export const createInputSchema = z.strictObject(fields);
export const updateInputSchema = z.strictObject(fields).partial().extend({ slug });
export const applicationSchema = z.strictObject({
    ...fields,
    /** Heading above the intro in earlier pages. Read, no longer written or shown. */
    focus: localized(40).optional(),
    /** Earlier form of projectWork: one text per project. Read, no longer written. */
    projectTexts: z.record(z.string(), localized(320)).optional(),
    version: z.literal(1),
    slug,
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
});

const knowledgeFields = {
    projectId: z.string().describe('A project id from list_projects.'),
    text: text(20_000).describe('Everything worth knowing about the project, as plain text or Markdown.'),
};

export const saveKnowledgeInputSchema = z.strictObject({
    ...knowledgeFields,
    updatedAt: z.string().optional()
        .describe('The updatedAt that get_project_knowledge returned. Leave out only when nothing is saved yet.'),
});
export const knowledgeSchema = z.strictObject({
    ...knowledgeFields,
    version: z.literal(1),
    updatedAt: z.iso.datetime(),
});

export type SaveKnowledgeInput = z.infer<typeof saveKnowledgeInputSchema>;
export type Knowledge = z.infer<typeof knowledgeSchema>;
export type CreateInput = z.infer<typeof createInputSchema>;
export type UpdateInput = z.infer<typeof updateInputSchema>;
export type Application = z.infer<typeof applicationSchema>;
