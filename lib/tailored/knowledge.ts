import { knowledgeSchema, type Knowledge, type SaveKnowledgeInput } from './schema';
import { ApplicationError, assertKnownProjects } from './service';
import type { KnowledgeStore } from './store';

/** Throws on a broken record: treating it as empty would let the next save overwrite it. */
async function readOne(store: KnowledgeStore, projectId: string): Promise<Knowledge | null> {
    const data = await store.get(projectId);
    return data === null ? null : knowledgeSchema.parse(data);
}

/** Saved texts of the given projects; projects without one are left out. */
export async function readKnowledge(
    store: KnowledgeStore, projectIds: readonly string[], knownIds: readonly string[],
): Promise<Knowledge[]> {
    assertKnownProjects(projectIds, knownIds);
    const records = await Promise.all(projectIds.map(id => readOne(store, id)));
    return records.filter(record => record !== null);
}

/** Replaces the text of a project. The caller proves it read the current one by passing its `updatedAt`. */
export async function saveKnowledge(
    store: KnowledgeStore, input: SaveKnowledgeInput, knownIds: readonly string[],
): Promise<Knowledge> {
    assertKnownProjects([input.projectId], knownIds);
    const current = await readOne(store, input.projectId);
    if (current && current.updatedAt !== input.updatedAt) {
        throw new ApplicationError(
            `"${input.projectId}" already has a saved text. Read it with get_project_knowledge, keep what still holds, `
            + 'and pass its updatedAt.',
        );
    }
    const record: Knowledge = {
        version: 1, projectId: input.projectId, text: input.text, updatedAt: new Date().toISOString(),
    };
    await store.put(record);
    return record;
}
