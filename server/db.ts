import pg from 'pg'

export interface Queryable {
  // rows come straight from the tables described in shared/crm.ts
  // oxlint-disable-next-line typescript/no-explicit-any
  query<T = any>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>
}
export interface Database extends Queryable {
  /** Runs everything in one transaction; an error undoes all of it. */
  tx<T>(work: (q: Queryable) => Promise<T>): Promise<T>
}

/*
 * Each entry runs once, in order. Never change one that has been released: add another below it.
 */
const migrations = [
  `
  create table users (
    id serial primary key, name text not null, email text not null unique, password_hash text not null,
    role text not null default 'staff' check (role in ('owner', 'staff')), active boolean not null default true,
    created_at timestamptz not null default now());
  create table sessions (
    token_hash text primary key, user_id int not null references users on delete cascade,
    kind text not null default 'login', expires_at timestamptz not null);
  create table throttle (key text not null, at timestamptz not null default now());
  create index throttle_key on throttle (key, at);
  create table settings (key text primary key, value jsonb not null);
  create table counters (name text primary key, last int not null);

  create table customers (
    id serial primary key, company text not null, contact text not null default '', email text not null default '',
    phone text not null default '', gstin text not null default '', address text not null default '',
    city text not null default '', pincode text not null default '', state_code text not null default '',
    ship_to text not null default '', notes text not null default '', created_at timestamptz not null default now());
  create table leads (
    id serial primary key, name text not null, company text not null default '', email text not null default '',
    phone text not null default '', interest text not null default '', quantity text not null default '',
    message text not null default '', source text not null default 'Other', stage text not null default 'new',
    lost_reason text not null default '', owner_id int references users on delete set null, follow_up date,
    value bigint not null default 0, customer_id int references customers on delete set null,
    created_at timestamptz not null default now(), updated_at timestamptz not null default now());
  create index leads_stage on leads (stage, created_at desc);
  create table items (
    id serial primary key, name text not null, part_no text not null default '', brand text not null default '',
    hsn text not null default '', unit text not null default 'Nos', rate bigint not null default 0,
    gst double precision not null default 18);
  create table documents (
    id serial primary key, kind text not null check (kind in ('quote', 'invoice')), number text unique,
    status text not null default 'draft', issue_date date not null, due_date date not null,
    customer_id int not null references customers, lead_id int references leads on delete set null,
    quote_id int references documents on delete set null, party jsonb not null, lines jsonb not null,
    place_of_supply text not null, po_no text not null default '', po_date date, transport text not null default '',
    terms text not null default '', notes text not null default '', cancel_reason text not null default '',
    taxable bigint not null, tax bigint not null, total bigint not null, paid bigint not null default 0,
    share_token text unique, seller jsonb, sent_at timestamptz, created_at timestamptz not null default now());
  create index documents_list on documents (kind, issue_date desc, id desc);
  create index documents_customer on documents (customer_id);
  create table payments (
    id serial primary key, document_id int not null references documents on delete cascade, amount bigint not null,
    paid_on date not null, method text not null default '', reference text not null default '',
    created_at timestamptz not null default now());
  create table activities (
    id serial primary key, kind text not null, body text not null default '',
    user_id int references users on delete set null, lead_id int references leads on delete cascade,
    customer_id int references customers on delete cascade, document_id int references documents on delete cascade,
    at timestamptz not null default now());
  create index activities_lead on activities (lead_id, at desc);
  create index activities_document on activities (document_id, at desc);
  `,
]

export async function migrate(db: Database) {
  await db.tx(async (q) => {
    // two instances can start at the same moment; the second waits here and then finds nothing to do
    await q.query('select pg_advisory_xact_lock(720431)')
    await q.query('create table if not exists schema_version (version int not null)')
    const done = (await q.query('select coalesce(max(version), 0)::int as v from schema_version')).rows[0].v as number
    for (let i = done; i < migrations.length; i++) {
      for (const statement of migrations[i].split(/;\s*(?:\n|$)/)) if (statement.trim()) await q.query(statement)
      await q.query('insert into schema_version values ($1)', [i + 1])
    }
  })
}

const asIs = (v: string) => v
/** Dates stay "YYYY-MM-DD" (no time zone shifts) and whole numbers come back as numbers. */
export const PARSERS: Record<number, (v: string) => unknown> = { 1082: asIs, 20: Number }

let override: Promise<Database> | undefined
let ready: Promise<Database> | undefined

/** Used by the development server and the tests, which run an in-process Postgres instead. */
export function setDatabase(db: Promise<Database>) {
  override = db
  ready = undefined
}

function connect(): Database {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!url) throw new Error('DATABASE_URL is not set')
  const pool = new pg.Pool({
    connectionString: url,
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
    types: { getTypeParser: (oid: number, format?: 'text' | 'binary') => PARSERS[oid] ?? pg.types.getTypeParser(oid, format as 'text') } as pg.CustomTypesConfig,
  })
  // a dropped idle connection is replaced on the next query; without a listener it would end the process
  pool.on('error', (e) => console.error('database connection lost', e.message))
  return {
    query: async (sql, params) => (await pool.query(sql, params)) as never,
    async tx(work) {
      const client = await pool.connect()
      let failed = false
      try {
        await client.query('begin')
        const result = await work({ query: async (sql, params) => (await client.query(sql, params)) as never })
        await client.query('commit')
        return result
      } catch (e) {
        await client.query('rollback').catch(() => (failed = true))
        throw e
      } finally {
        client.release(failed)
      }
    },
  }
}

/** The database, with its tables up to date. */
export function database(): Promise<Database> {
  ready ??= (async () => {
    const db = await (override ?? connect())
    await migrate(db)
    return db
  })().catch((e) => {
    ready = undefined // try again on the next request
    throw e
  })
  return ready
}
