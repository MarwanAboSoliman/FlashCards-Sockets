import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema.ts";
import { env } from "../lib/env.ts";

process.loadEnvFile();



export const db = drizzle(env.DATABASE_URL, { schema });
