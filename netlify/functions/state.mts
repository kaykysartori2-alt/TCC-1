import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

export default async (req: Request, context: Context) => {
  const { id } = context.params;

  if (!id || id.length < 6 || id.length > 64) {
    return Response.json({ error: "Invalid project ID" }, { status: 400 });
  }

  const store = getStore({ name: "projects", consistency: "strong" });

  if (req.method === "GET") {
    const data = await store.get(id, { type: "json" });
    if (!data) {
      return Response.json(null, { status: 200 });
    }
    return Response.json(data);
  }

  if (req.method === "PUT") {
    const body = await req.json();
    await store.setJSON(id, body);
    return Response.json({ ok: true });
  }

  return Response.json({ error: "Method not allowed" }, { status: 405 });
};

export const config: Config = {
  path: "/api/state/:id",
  method: ["GET", "PUT"],
};
