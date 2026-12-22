import { parseManifest } from "@/lib/private-pages/manifest.mjs";
import { handleRedeploy } from "@/lib/private-pages/redeploy.mjs";
import manifest from "@/private-pages/pages.json";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { status, body } = await handleRedeploy({
    authorization: request.headers.get("authorization"),
    cronSecret: process.env.CRON_SECRET,
    hookUrl: process.env.DEPLOY_HOOK_URL,
    pages: parseManifest(manifest),
    builtAt: new Date(process.env.BUILD_TIME ?? 0),
    now: new Date(),
    fetch,
  });
  return Response.json(body, { status });
}
