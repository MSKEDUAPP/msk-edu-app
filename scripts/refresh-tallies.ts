import { readFileSync } from "node:fs"

try {
  const env = readFileSync(new URL("../.env", import.meta.url), "utf8")
  for (const line of env.split("\n")) {
    const match = line.match(/^([^#=]+)=(.*)$/)
    if (!match) continue
    const key = match[1].trim()
    if (!process.env[key]) process.env[key] = match[2].trim().replace(/^"|"$/g, "")
  }
} catch {
  process.env.DATABASE_URL ??=
    "postgresql://wonderquest:wonderquest@localhost:54329/wonderquest?schema=public"
}
process.env.DIRECT_URL ??= process.env.DATABASE_URL

async function main() {
  const { ensureTallies } = await import("../src/lib/tallies")
  const force = process.argv.includes("--force")
  const tallies = await ensureTallies(force)
  for (const tally of tallies) {
    console.log(
      `${tally.factId}: checked ${tally.checkedAt?.slice(0, 10)} · as of ${tally.labelDate} · ${JSON.stringify(tally.figures)}`,
    )
  }
  console.log(force ? "Forced a weekly tally check." : "Weekly tally check complete. Due again in 7 days.")
}

main()
