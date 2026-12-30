import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;

// Local testing only: send queries to a throwaway database on this machine
// (never honoured for any other host).
const localEndpoint = process.env.DB_HTTP_ENDPOINT;
if (localEndpoint && /^http:\/\/(127\.0\.0\.1|localhost):\d+\//.test(localEndpoint)) {
  neonConfig.fetchEndpoint = localEndpoint;
}

export const dbReady = Boolean(url);

export const db = url ? drizzle(neon(url), { schema }) : null;
