import { ACTIONS_HEADERS } from "@/lib/actions";

export const GET = () =>
  Response.json(
    { rules: [{ pathPattern: "/market/*", apiPath: "/api/actions/bet/*" }] },
    { headers: ACTIONS_HEADERS },
  );

export const OPTIONS = () => new Response(null, { headers: ACTIONS_HEADERS });
