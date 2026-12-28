import { addProject, setProjectHidden, updateProject } from './catalog-service';
import { run, type Server } from './mcp-reply';
import { addProjectInputSchema, updateProjectInputSchema, visibilityInputSchema } from './project-schema';
import type { CatalogStore } from './store';

const APPROVAL = 'Before calling, show the user every text in both languages, the links and where it will appear, '
    + 'and get their explicit approval. Do not call this without approval.';
const NOT_SAVED = 'The change was not saved because storage failed. Check list_projects before trying again.';

/** Tools that change which projects the site has. `refreshHome` runs after every saved change. */
export function registerProjectTools(server: Server, getCatalog: () => CatalogStore, refreshHome: () => void): void {
    // The change is already saved, so a failed refresh must not be reported as a failed save.
    const refresh = () => {
        try {
            refreshHome();
        } catch (error) {
            console.error('Could not refresh the home page:', error);
        }
    };

    server.registerTool('add_project', {
        title: 'Add portfolio project',
        description: 'Adds a new project to the portfolio. It goes live at once, without a deploy. '
            + 'Ask the user for what is missing: what they did themselves, team size, dates, links. Never guess these. '
            + 'Follow the writing rules from list_projects. The texts are public: no secrets, no confidential details. '
            + `Screenshots cannot be added here. ${APPROVAL}`,
        inputSchema: addProjectInputSchema,
        annotations: { readOnlyHint: false, destructiveHint: false },
    }, input => run(async () => {
        const { id, placement } = await addProject(getCatalog(), input);
        refresh();
        const where = placement === 'home' ? 'on the home page and on application pages' : 'on application pages only';
        return `Project added: ${id}. It is shown ${where}. Offer to save its technical details with save_project_knowledge.`;
    }, NOT_SAVED));

    server.registerTool('update_project', {
        title: 'Update portfolio project',
        description: 'Changes the given fields of a project that was added with add_project. null removes an optional field. '
            + `Projects marked builtIn in list_projects can only be changed in the site's code. ${APPROVAL}`,
        inputSchema: updateProjectInputSchema,
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
    }, input => run(async () => {
        const { id } = await updateProject(getCatalog(), input);
        refresh();
        return `Project updated: ${id}`;
    }, NOT_SAVED));

    server.registerTool('set_project_visibility', {
        title: 'Hide or show portfolio project',
        description: 'Hides a project from the home page and from every application page, including pages already sent, or shows it again. '
            + 'Nothing is deleted. Works for every project. Before calling, tell the user this and get their explicit approval.',
        inputSchema: visibilityInputSchema,
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
    }, ({ projectId, hidden }) => run(async () => {
        await setProjectHidden(getCatalog(), projectId, hidden);
        refresh();
        return `Project ${hidden ? 'hidden' : 'shown again'}: ${projectId}`;
    }, NOT_SAVED));
}
