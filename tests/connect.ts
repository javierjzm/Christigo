import { randomBytes } from "node:crypto";
import { Client } from "pg";
import { connect } from "@/db";

/** En memoria. Con TEST_DATABASE_URL, en una base nueva de ese Postgres, que es lo que hay en el servidor. */
export async function testDatabase() {
  const server = process.env.TEST_DATABASE_URL;
  if (!server) return connect(undefined, "memory://");
  const name = `prueba_${randomBytes(6).toString("hex")}`;
  const client = new Client({ connectionString: server });
  await client.connect();
  await client.query(`create database ${name}`);
  await client.end();
  const url = new URL(server);
  url.pathname = `/${name}`;
  return connect(url.href);
}
