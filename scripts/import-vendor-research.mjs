import { readFile } from "node:fs/promises";
import { Prisma, PrismaClient } from "@prisma/client";

const data = JSON.parse(await readFile(process.argv[2], "utf8"));
const db = new PrismaClient();
async function importTable(tx, name, records) {
  const table = Prisma.raw('"' + name + '"');
  const columns = Object.keys(records[0]).map(key => {
    if (!/^[A-Za-z]+$/.test(key)) throw new Error("Unexpected workbook field");
    return Prisma.raw('"' + key + '"');
  });
  const updates = columns.slice(1).map(column => Prisma.sql`${column} = EXCLUDED.${column}`);
  const fields = Prisma.join(columns);
  const count = await tx.$executeRaw(Prisma.sql`
    INSERT INTO ${table} (${fields})
    SELECT ${fields} FROM jsonb_populate_recordset(NULL::${table}, ${JSON.stringify(records)}::jsonb)
    ON CONFLICT ("sourceRow") DO UPDATE SET ${Prisma.join(updates)}
  `);
  if (count !== records.length) throw new Error("Workbook count mismatch");
  return count;
}

try {
  const counts = await db.$transaction(async tx => ({
    agents: await importTable(tx, "VendorAgent", data.agents),
    applications: await importTable(tx, "VendorApplication", data.applications),
  }));
  console.log(JSON.stringify(counts));
} finally {
  await db.$disconnect();
}
