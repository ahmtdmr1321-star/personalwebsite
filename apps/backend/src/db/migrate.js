const fs = require('fs');
const path = require('path');
const { pool } = require('./pool');

async function migrate() {
  const schemaPath = path.join(__dirname, '..', '..', '..', '..', 'database', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
  console.log('Datenbankschema wurde erfolgreich angewendet.');
}

migrate()
  .catch((error) => {
    console.error('Migration fehlgeschlagen:', error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
