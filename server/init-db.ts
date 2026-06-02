import { db } from "./db";
import { authTerritories, authChapters, users, trailProgress } from "@shared/schema";
import { eq, and, isNotNull, ne } from "drizzle-orm";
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
  "Colonials": [
    "Adirondack",
    "Blue Ridge",
    "George Washington",
    "John Fenwick",
    "Kanawha",
    "Kings Pine",
    "Minutemen",
    "Pathfinder"
  ],
  "Explorers": [
    "Chippewa",
    "Davy Crockett",
    "Fort Kearney",
    "Hugh Glass",
    "Lewis and Clark",
    "North Star",
    "Rough Riders"
  ],
  "Mountainmen": [
    "El Dorado",
    "Gila River",
    "Grand Canyon",
    "High Sierra",
    "Kamehameha",
    "Kit Carson",
    "Sequoia",
    "Sierra Grizzly"
  ],
  "Plainsmen": [
    "Los Azteca",
    "El Rio Colorado",
    "El Vaquero",
    "Hawken Rifle",
    "Indian Nation",
    "Jedediah Smith",
    "Juan Sequin",
    "Palo Duro",
    "Shawnee Trail",
    "Texas Independence"
  ],
  "Riflemen": [
    "Agueybana",
    "Appalachee",
    "Creek",
    "Cheroqui",
    "Okefenokee",
    "Old Hickory",
    "Ponce de Leon",
    "Seminole",
    "Swamp Fox"
  ],
  "Rivermen": [],
  "Trappers": [
    "Chief Washakie",
    "Denali Frontiersmen",
    "Hudson Bay",
    "Jim Bridger",
    "Little Big Horn",
    "Marcus Whitman"
  ],
  "Voyagers": [],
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
        await db.insert(authChapters).values({
          name: chapterName,
          territoryId: inserted.id,
        });
      }
      console.log(`    Added ${chapters.length} chapters`);
    }
    
    console.log("Database seeding complete!");
  } else {
    console.log(`Found ${existingTerritories.length} territories.`);
    
    const existingChapters = await db.select().from(authChapters);
    if (existingChapters.length === 0) {
      console.log("No chapters found. Seeding chapters for existing territories...");
      
      for (const territory of existingTerritories) {
        const chapters = TERRITORY_CHAPTERS[territory.name] || [];
        for (const chapterName of chapters) {
          await db.insert(authChapters).values({
            name: chapterName,
            territoryId: territory.id,
          });
        }
        console.log(`  Added ${chapters.length} chapters to ${territory.name}`);
      }
      console.log("Chapter seeding complete!");
    } else {
      console.log(`Found ${existingChapters.length} chapters. Skipping chapter seed.`);
    }
  }
  
  const superAdminEmail = "Trevormccrate@gmail.com";
  const existingAdmin = await db.select().from(users).where(eq(users.email, superAdminEmail));

  const rawPassword = process.env.SUPER_ADMIN_PASSWORD;
  if (!rawPassword) {
    console.error("SUPER_ADMIN_PASSWORD secret is not set. Skipping super admin setup.");
    return;
  }
  const hashedPassword = await bcrypt.hash(rawPassword, 10);
  if (existingAdmin.length === 0) {
    console.log("Creating super admin account...");
    await db.insert(users).values({
      id: crypto.randomUUID(),
      name: "Trevor Mccrate",
      email: superAdminEmail,
      password: hashedPassword,
      role: 6,
      status: "active",
      territoryId: 4,
    });
    console.log("Super admin account created.");
  } else {
    console.log("Updating super admin password...");
    await db.update(users).set({ password: hashedPassword }).where(eq(users.email, superAdminEmail));
    console.log("Super admin password updated.");
  }

  // Sync trail progress for users with FCF rank
  await syncTrailProgressForRanks();
}

async function syncTrailProgressForRanks() {
  console.log("Syncing trail progress for users with FCF ranks...");
  
  const usersWithRank = await db.select().from(users).where(
    and(isNotNull(users.fcfRank), ne(users.fcfRank, ""))
  );
  
  if (usersWithRank.length === 0) {
    console.log("No users with FCF rank to sync.");
    return;
  }

  const frontiersmanItems = ["f1", "f2", "f3", "f4", "f5"];
  const buckskinItems = ["b1", "b2", "b3", "b4", "b5"];
  const wildernessItems = ["w1", "w2", "w3", "w4", "w5"];

  for (const user of usersWithRank) {
    // Check if user already has trail progress
    const existingProgress = await db.select().from(trailProgress).where(eq(trailProgress.userId, user.id));
    
    if (existingProgress.length > 0) {
      continue; // Skip users who already have progress
    }

    console.log(`  Setting trail progress for ${user.name} (${user.fcfRank})`);

    if (user.fcfRank === "Frontiersman") {
      await db.insert(trailProgress).values({ userId: user.id, mapKey: "frontiersman", completedSubItems: frontiersmanItems });
    } else if (user.fcfRank === "Buckskin") {
      await db.insert(trailProgress).values({ userId: user.id, mapKey: "frontiersman", completedSubItems: frontiersmanItems });
      await db.insert(trailProgress).values({ userId: user.id, mapKey: "buckskin", completedSubItems: buckskinItems });
    } else if (user.fcfRank === "Wilderness") {
      await db.insert(trailProgress).values({ userId: user.id, mapKey: "frontiersman", completedSubItems: frontiersmanItems });
      await db.insert(trailProgress).values({ userId: user.id, mapKey: "buckskin", completedSubItems: buckskinItems });
      await db.insert(trailProgress).values({ userId: user.id, mapKey: "wilderness", completedSubItems: wildernessItems });
    }
  }

  console.log(`Trail progress sync complete for ${usersWithRank.length} users.`);
}
