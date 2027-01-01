/**
 * Generates the Prisma client for the right datasource provider:
 * PostgreSQL when DATABASE_URL points to a hosted Postgres database (Vercel),
 * SQLite otherwise (local development).
 */
import { spawnSync } from 'node:child_process';

const isPostgres = /^postgres(ql)?:\/\//i.test(process.env.DATABASE_URL ?? '');
const schema = isPostgres ? 'prisma/schema.postgres.prisma' : 'prisma/schema.prisma';
const bin = process.platform === 'win32' ? 'prisma.cmd' : 'prisma';

console.log(`[Screenify] Generating Prisma client from ${schema}`);
const result = spawnSync(bin, ['generate', `--schema=${schema}`], { stdio: 'inherit', shell: true });
process.exit(result.status ?? 1);
