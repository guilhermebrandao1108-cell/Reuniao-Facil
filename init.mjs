import pg from 'pg';
import {readFile} from 'node:fs/promises';
process.loadEnvFile('.env');
const db=new pg.Client({connectionString:process.env.DATABASE_URL});
await db.connect();
try { await db.query(await readFile('schema.sql','utf8'));console.log('Banco local preparado.'); }
finally { await db.end() }

