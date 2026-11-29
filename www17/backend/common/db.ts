import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';
import { getServerConfig } from '../config/env';
import { seedInitialDatabase } from './seed';

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowCount: number;
}

export interface DatabaseClient {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<QueryResult<T>>;
  exec(sql: string): Promise<void>;
  driverName: 'pglite-postgresql-17' | 'pg-supabase-pool';
}

declare global {
  // eslint-disable-next-line no-var
  var __priceradarDbPromise: Promise<DatabaseClient> | undefined;
}

function resolveProjectRoot(): string {
  const cwd = process.cwd();
  if (fs.existsSync(path.join(cwd, 'prisma', 'migrations', '0001_init', 'migration.sql'))) {
    return cwd;
  }
  const nested = path.join(cwd, 'www17');
  if (fs.existsSync(path.join(nested, 'prisma', 'migrations', '0001_init', 'migration.sql'))) {
    return nested;
  }
  return cwd;
}

async function createAndInitializeDb(): Promise<DatabaseClient> {
  const cfg = getServerConfig();
  const rootDir = resolveProjectRoot();
  const migrationPath = path.join(rootDir, 'prisma', 'migrations', '0001_init', 'migration.sql');
  const migrationSql = fs.readFileSync(migrationPath, 'utf8');

  let client: DatabaseClient;

  if (cfg.databaseUrl && /^postgres(ql)?:\/\//i.test(cfg.databaseUrl)) {
    const pool = new pg.Pool({ connectionString: cfg.databaseUrl, max: 10 });
    client = {
      driverName: 'pg-supabase-pool',
      async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
        const res = await pool.query(sql, params);
        return { rows: res.rows as T[], rowCount: res.rowCount ?? res.rows.length };
      },
      async exec(sql: string) {
        await pool.query(sql);
      }
    };
  } else {
    let pglite: PGlite;
    if (cfg.useMemoryDb) {
      pglite = new PGlite();
    } else {
      const dataDir = path.join(rootDir, 'data', 'pgdata');
      fs.mkdirSync(dataDir, { recursive: true });
      pglite = new PGlite(dataDir);
    }
    client = {
      driverName: 'pglite-postgresql-17',
      async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
        const res = await pglite.query<T>(sql, params);
        return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
      },
      async exec(sql: string) {
        await pglite.exec(sql);
      }
    };
  }

  await client.exec(migrationSql);
  await seedInitialDatabase(client);

  return client;
}

export async function getDb(): Promise<DatabaseClient> {
  if (!globalThis.__priceradarDbPromise) {
    globalThis.__priceradarDbPromise = createAndInitializeDb();
  }
  return globalThis.__priceradarDbPromise;
}

export async function resetDbForTests(): Promise<DatabaseClient> {
  globalThis.__priceradarDbPromise = createAndInitializeDb();
  return globalThis.__priceradarDbPromise;
}
