import { db } from "./db";
import { authTerritories, authDistricts, users } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const FCF_TERRITORIES = [
  { name: "Colonials" },
  { name: "Explorers" },
  { name: "Mountainmen" },
  { name: "Plainsmen" },
  { name: "Riflemen" },
  { name: "Rivermen" },
  { name: "Trappers" },
  { name: "Voyagers" },
];

const TERRITORY_CHAPTERS: Record<string, string[]> = {
  "Colonials": ["Appalachian", "Atlantic", "Carolina", "Chesapeake", "Florida", "Georgia", "Gulf", "Ohio Valley", "Tennessee Valley"],
  "Explorers": ["Badger", "Great Lakes", "Hawkeye", "Land of Lincoln", "North Star", "Northwoods"],
  "Mountainmen": ["Arizona", "Colorado", "New Mexico", "Rocky Mountain", "Utah"],
  "Plainsmen": ["Heartland", "Kansas", "Nebraska", "Oklahoma", "South Plains", "Texas North", "Texas South"],
  "Riflemen": ["Blue Grass", "Gateway", "Heart of America", "Ozark", "Show-Me"],
  "Rivermen": ["Alabama", "Arkansas", "Bayou", "Delta", "Mississippi", "Pelican"],
  "Trappers": ["Alaska", "Cascade", "Inland Empire", "Montana", "Oregon Trail", "Pacific Northwest"],
  "Voyagers": ["Golden State North", "Golden State South", "Hawaii", "Nevada", "Pacific Southwest"],
};

export async function initializeDatabase() {
  console.log("Checking database initialization...");

  const existingTerritories = await db.select().from(authTerritories);
  
  if (existingTerritories.length === 0) {
    console.log("No territories found. Seeding FCF territories and chapters...");
    
    for (const territory of FCF_TERRITORIES) {
      const [inserted] = await db.insert(authTerritories).values(territory).returning();
      console.log(`  Created territory: ${territory.name}`);
      
      const chapters = TERRITORY_CHAPTERS[territory.name] || [];
      for (const chapterName of chapters) {
        await db.insert(authDistricts).values({
          name: chapterName,
          territoryId: inserted.id,
        });
      }
      console.log(`    Added ${chapters.length} chapters`);
    }
    
    console.log("Database seeding complete!");
  } else {
    console.log(`Found ${existingTerritories.length} territories. Skipping seed.`);
  }
  
  // Ensure super admin account exists (for APPLESAUCE backdoor)
  const superAdminEmail = "Trevormccrate@gmail.com";
  const existingAdmin = await db.select().from(users).where(eq(users.email, superAdminEmail));
  
  if (existingAdmin.length === 0) {
    console.log("Creating super admin account...");
    const hashedPassword = await bcrypt.hash("Trevor2025!", 10);
    await db.insert(users).values({
      id: crypto.randomUUID(),
      name: "Trevor Mccrate",
      email: superAdminEmail,
      password: hashedPassword,
      role: 6,
      status: "active",
      territoryId: 4,
      districtId: 33,
    });
    console.log("Super admin account created.");
  }
}
