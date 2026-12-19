import { db } from './src/db/db';
import { users } from './src/db/schema';
import { eq } from 'drizzle-orm';

async function main() {
  const result = await db.select().from(users).where(eq(users.role, 'admin'));
  console.log(result);
}

main();