// Runs after `bun install`. In production, brings the database schema in line
// with src/db/schema.ts (`drizzle-kit push`), so a deploy that installs
// dependencies also updates the tables. Development installs are left alone.
import { spawnSync } from "node:child_process";

if (process.env.NODE_ENV !== "production") {
	process.exit(0);
}

// e.g. the Docker build stage, which has no database (docker-compose.yml runs
// the migrations instead). Opt out explicitly with SKIP_DB_PUSH=1.
if (process.env.SKIP_DB_PUSH || !process.env.DATABASE_URL) {
	console.log("postinstall: skipping db:push (no DATABASE_URL or SKIP_DB_PUSH set).");
	process.exit(0);
}

console.log("postinstall: NODE_ENV=production, pushing the database schema…");
const result = spawnSync("drizzle-kit", ["push"], {
	stdio: "inherit",
	// Resolves the local drizzle-kit binary from node_modules/.bin.
	shell: process.platform === "win32",
	env: {
		...process.env,
		PATH: `node_modules/.bin${process.platform === "win32" ? ";" : ":"}${process.env.PATH}`,
	},
});

if (result.status !== 0) {
	// Fail the install so a deploy never runs against an out-of-date schema.
	console.error("postinstall: db:push failed.");
	process.exit(result.status ?? 1);
}
