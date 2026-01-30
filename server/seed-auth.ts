import { db } from "./db";
import { authTerritories, authDistricts, authOutposts, users } from "@shared/schema";
import bcrypt from "bcryptjs";

async function seedAuthData() {
  console.log("Seeding auth data...");

  const territories = [
    { name: "Great Lakes Territory" },
    { name: "Rocky Mountain Territory" },
    { name: "North Central Territory" },
    { name: "Southwest Territory" },
    { name: "Gulf States Territory" },
  ];

  const insertedTerritories = await db.insert(authTerritories).values(territories).returning();
  console.log(`Inserted ${insertedTerritories.length} territories`);

  const greatLakesId = insertedTerritories[0].id;
  const rockyMtnId = insertedTerritories[1].id;

  const districts = [
    { name: "Michigan District", territoryId: greatLakesId },
    { name: "Ohio District", territoryId: greatLakesId },
    { name: "Indiana District", territoryId: greatLakesId },
    { name: "Colorado District", territoryId: rockyMtnId },
    { name: "Wyoming District", territoryId: rockyMtnId },
  ];

  const insertedDistricts = await db.insert(authDistricts).values(districts).returning();
  console.log(`Inserted ${insertedDistricts.length} districts`);

  const michiganId = insertedDistricts[0].id;
  const ohioId = insertedDistricts[1].id;

  const outposts = [
    { outpostNumber: "101", districtId: michiganId, territoryId: greatLakesId },
    { outpostNumber: "102", districtId: michiganId, territoryId: greatLakesId },
    { outpostNumber: "201", districtId: ohioId, territoryId: greatLakesId },
    { outpostNumber: "301", districtId: insertedDistricts[3].id, territoryId: rockyMtnId },
  ];

  const insertedOutposts = await db.insert(authOutposts).values(outposts).returning();
  console.log(`Inserted ${insertedOutposts.length} outposts`);

  const password = await bcrypt.hash("password123", 10);

  const demoUsers = [
    {
      name: "Member User",
      email: "member@fcf.org",
      password,
      role: 2,
      status: "active",
      territoryId: greatLakesId,
      districtId: michiganId,
      outpostNumber: "101",
    },
    {
      name: "Outpost Coordinator",
      email: "outpost@fcf.org",
      password,
      role: 2.5,
      status: "active",
      territoryId: greatLakesId,
      districtId: michiganId,
      outpostNumber: "101",
    },
    {
      name: "District Leader",
      email: "district@fcf.org",
      password,
      role: 3,
      status: "active",
      territoryId: greatLakesId,
      districtId: michiganId,
    },
    {
      name: "Territory Leader",
      email: "territory@fcf.org",
      password,
      role: 4,
      status: "active",
      territoryId: greatLakesId,
    },
    {
      name: "Master Admin",
      email: "admin@fcf.org",
      password,
      role: 5,
      status: "active",
    },
  ];

  const insertedUsers = await db.insert(users).values(demoUsers).returning();
  console.log(`Inserted ${insertedUsers.length} demo users`);

  console.log("\nDemo users created with password 'password123':");
  console.log("  - member@fcf.org (Member)");
  console.log("  - outpost@fcf.org (Outpost Coordinator)");
  console.log("  - district@fcf.org (Chapter/District Leader)");
  console.log("  - territory@fcf.org (Territory Leader)");
  console.log("  - admin@fcf.org (Master)");
  
  console.log("\nAuth data seeding complete!");
}

seedAuthData()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
