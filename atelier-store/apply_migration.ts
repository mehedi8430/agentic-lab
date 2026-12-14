import { neon } from '@neondatabase/serverless';
import * as fs from 'fs';

async function applyMigration() {
  const sql = neon(process.env.DATABASE_URL!);

  // Read migration file
  const migrationSql = fs.readFileSync('./drizzle/0002_conscious_gideon.sql', 'utf8');

  // Split into statements
  const statements = migrationSql
    .split('--> statement-breakpoint')
    .map(s => s.trim())
    .filter(Boolean);

  console.log(`Applying ${statements.length} SQL statements...`);

  for (const statement of statements) {
    try {
      await sql.unsafe(statement);
      console.log('Success:', statement.substring(0, 50).replace(/\n/g, ' ') + '...');
    } catch(e: any) {
      if (e.message?.includes('already exists')) {
        console.log('Skipped (already exists):', statement.substring(0, 50).replace(/\n/g, ' ') + '...');
      } else {
        console.error('Error executing statement:', e.message);
      }
    }
  }

  // Verify tables
  const tables = await sql`SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name`;
  console.log('\nUpdated Tables:', tables.map(t => t.table_name));
}

applyMigration();