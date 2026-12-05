import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/netlify-db';

const database = drizzle();

export const db = {
  prepare(statement) {
    const parts = statement.split('?');
    const execute = (...params) => {
      if (params.length !== parts.length - 1) throw new Error('SQL parameter count mismatch.');
      const query = sql.raw(parts[0]);
      params.forEach((param, index) => query.append(sql`${param}${sql.raw(parts[index + 1])}`));
      return database.execute(query);
    };
    return {
      all: async (...params) => (await execute(...params)).rows,
      get: async (...params) => (await execute(...params)).rows[0],
      run: execute,
    };
  },
};
