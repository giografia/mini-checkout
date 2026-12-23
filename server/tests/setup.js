import { runner } from "node-pg-migrate";
import pg from "pg";

//runs once before tests: creates  empty test database with our tables
export default async function setup(project) {
  const admin = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await admin.connect();
  await admin.query("DROP DATABASE IF EXISTS checkout_test");
  await admin.query("CREATE DATABASE checkout_test");
  await admin.end();

  await runner({
    databaseUrl: project.config.env.DATABASE_URL,
    dir: "migrations",
    direction: "up",
    migrationsTable: "pgmigrations",
    log: () => {},
  });
}
