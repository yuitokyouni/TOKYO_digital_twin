import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
export const source = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
export const db = new DatabaseSync(':memory:');
db.exec(source('drizzle/0000_progress.sql'));

// D1 subset used by this Worker. Exercise its actual SQL against SQLite.
export const DB = {
  prepare(sql) {
    const stmt = db.prepare(sql);
    return {
      bind(...args) {
        return {
          first: () => stmt.get(...args) ?? null,
          execute: () => stmt.columns().length ? { results: stmt.all(...args) }
            : { results: [], meta: stmt.run(...args) }
        };
      }
    };
  },
  batch(queries) {
    db.exec('BEGIN');
    try {
      const result = queries.map(q => q.execute());
      db.exec('COMMIT');
      return result;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }
};
