const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function openDb() {
  return open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  });
}

async function initializeDb() {
  const db = await openDb();
  
  // Create Users table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT
    )
  `);

  // Create Employees table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT,
      lastName TEXT,
      email TEXT UNIQUE,
      position TEXT,
      department TEXT,
      salary REAL,
      dateOfJoining TEXT
    )
  `);

  // Create a default admin user if not exists (admin/admin123)
  // Password hash for 'admin123' generated separately or on startup check
  // For simplicity, we'll handle seeding in the main index or a separate seed script if needed.
  // But let's keep it simple here.

  return db;
}

module.exports = { openDb, initializeDb };
