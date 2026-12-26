// One typed client for the whole app. `paths` is generated from the API's OpenAPI file
// (npm run api:types), so TypeScript knows every endpoint, its inputs and its answer.
import createClient from "openapi-fetch";

import type { paths } from "./schema";

// NEXT_PUBLIC_ variables are copied into the browser code when the app is built.
// Never put a secret in one: anyone can read it in the browser.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export const api = createClient<paths>({ baseUrl: API_URL });
