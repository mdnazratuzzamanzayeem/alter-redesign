import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';
import { config, isDatabaseConfigured } from './config.ts';

let pool: Pool | null = null;

/**
 * Custom sanitized error so table names, SQL text, or connection details
 * never leak to HTTP clients.
 */
export class DatabaseError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, code = 'DATABASE_ERROR', statusCode = 500, cause?: unknown) {
    super(message, { cause });
    this.name = 'DatabaseError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

/**
 * Returns the lazily initialized PostgreSQL pool.
 * Never probes the database on module load or server startup.
 * Compatible with IPv4 Supabase Supavisor pooler (ports 6543 / 5432).
 */
export function getPool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new DatabaseError(
      'Central database is not configured yet.',
      'DATABASE_NOT_CONFIGURED',
      503
    );
  }

  if (!pool) {
    pool = new Pool({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.database,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 8_000,
      ssl: config.db.ssl ? { rejectUnauthorized: config.isProd } : false,
    });

    pool.on('error', (err) => {
      console.error('[db] Idle client error:', err.message);
    });
  }

  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  try {
    const db = getPool();
    // Unnamed statements work cleanly with Supavisor transaction pooler (port 6543)
    return await db.query<T>(text, params);
  } catch (err) {
    if (err instanceof DatabaseError) throw err;
    console.error('[db] Query failure:', (err as Error)?.message || err);
    throw new DatabaseError('A database error occurred.', 'DATABASE_ERROR', 500, err);
  }
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const db = getPool();
  let client: PoolClient | null = null;
  try {
    client = await db.connect();
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    if (client) {
      await client.query('ROLLBACK').catch(() => undefined);
    }
    if (err instanceof DatabaseError) throw err;
    console.error('[db] Transaction failure:', (err as Error)?.message || err);
    throw new DatabaseError('A database transaction error occurred.', 'DATABASE_ERROR', 500, err);
  } finally {
    client?.release();
  }
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
