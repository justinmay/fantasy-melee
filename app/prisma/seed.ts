import { config } from "dotenv";
config();

import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL!;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// SSBMRank 2025 (ranks 11-100)
const ssbmrank2025 = [
  { rank: 11, tag: "Trif", country: "ES", mains: ["Peach"] },
  { rank: 12, tag: "Nicki", country: "DE", mains: ["Ice Climbers", "Fox"] },
  { rank: 13, tag: "Soonsay", country: "CA", mains: ["Fox"] },
  { rank: 14, tag: "Aklo", country: "US", mains: ["Fox", "Link"] },
  { rank: 15, tag: "Salt", country: "US", mains: ["Captain Falcon", "Falco"] },
  { rank: 16, tag: "Krudo", country: "US", mains: ["Sheik"] },
  { rank: 17, tag: "Aura", country: "US", mains: ["Peach"] },
  { rank: 18, tag: "Ginger", country: "US", mains: ["Falco"] },
  { rank: 19, tag: "Junebug", country: "US", mains: ["Donkey Kong"] },
  { rank: 20, tag: "Ossify", country: "US", mains: ["Marth"] },
  { rank: 21, tag: "Magi", country: "US", mains: ["Falco"] },
  { rank: 22, tag: "MOF", country: "US", mains: ["Ice Climbers"] },
  { rank: 23, tag: "aMSa", country: "JP", mains: ["Yoshi"] },
  { rank: 24, tag: "Panda", country: "US", mains: ["Fox"] },
  { rank: 25, tag: "Zamu", country: "US", mains: ["Fox"] },
  { rank: 26, tag: "n0ne", country: "NI", mains: ["Captain Falcon", "Ganondorf"] },
  { rank: 27, tag: "SluG", country: "US", mains: ["Ice Climbers"] },
  { rank: 28, tag: "RapMonster", country: "US", mains: ["Luigi"] },
  { rank: 29, tag: "Khryke", country: "US", mains: ["Marth", "Ice Climbers"] },
  { rank: 30, tag: "404Cray", country: "US", mains: ["Falco"] },
  { rank: 31, tag: "JChu", country: "US", mains: ["Pikachu"] },
  { rank: 32, tag: "Ben", country: "US", mains: ["Sheik", "Luigi"] },
  { rank: 33, tag: "Daytripper", country: "US", mains: ["Fox"] },
  { rank: 34, tag: "Chem", country: "US", mains: ["Fox"] },
  { rank: 35, tag: "Spark", country: "US", mains: ["Sheik", "Marth"] },
  { rank: 36, tag: "Zuppy", country: "CA", mains: ["Fox"] },
  { rank: 37, tag: "OkayP.", country: "US", mains: ["Pikachu", "Fox"] },
  { rank: 38, tag: "Medz", country: "US", mains: ["Fox", "Marth"] },
  { rank: 39, tag: "Morsecode762", country: "US", mains: ["Samus"] },
  { rank: 40, tag: "Sirmeris", country: "US", mains: ["Peach"] },
  { rank: 41, tag: "Epoodle", country: "US", mains: ["Marth"] },
  { rank: 42, tag: "Preeminent", country: "US", mains: ["Fox"] },
  { rank: 43, tag: "Maelstrom", country: "US", mains: ["Fox"] },
  { rank: 44, tag: "Zanya", country: "US", mains: ["Sheik", "Fox", "Zelda"] },
  { rank: 45, tag: "Smash Papi", country: "US", mains: ["Fox"] },
  { rank: 46, tag: "Kevbot", country: "US", mains: ["Fox"] },
  { rank: 47, tag: "Chickenman400", country: "US", mains: ["Falco"] },
  { rank: 48, tag: "Dawson", country: "US", mains: ["Jigglypuff"] },
  { rank: 49, tag: "Faust", country: "CA", mains: ["Jigglypuff"] },
  { rank: 50, tag: "Slowking", country: "US", mains: ["Falco"] },
  { rank: 51, tag: "Boyd", country: "US", mains: ["Ice Climbers"] },
  { rank: 52, tag: "Graves", country: "US", mains: ["Falco"] },
  { rank: 53, tag: "Kacey", country: "US", mains: ["Falco"] },
  { rank: 54, tag: "Seven", country: "US", mains: ["Sheik"] },
  { rank: 55, tag: "BING", country: "US", mains: ["Donkey Kong", "Falco", "Captain Falcon"] },
  { rank: 56, tag: "Rikzz", country: "DE", mains: ["Fox"] },
  { rank: 57, tag: "Inky", country: "CA", mains: ["Sheik"] },
  { rank: 58, tag: "mvlvchi", country: "US", mains: ["Peach"] },
  { rank: 59, tag: "Foxy Grandpa", country: "US", mains: ["Sheik", "Fox"] },
  { rank: 60, tag: "DarkGenex", country: "US", mains: ["Ice Climbers"] },
  { rank: 61, tag: "Joey Donuts", country: "US", mains: ["Falco"] },
  { rank: 62, tag: "Frostbyte", country: "US", mains: ["Ice Climbers"] },
  { rank: 63, tag: "Mot$", country: "US", mains: ["Fox", "Sheik"] },
  { rank: 64, tag: "Lowercase hero", country: "US", mains: ["Fox"] },
  { rank: 65, tag: "Drephen", country: "US", mains: ["Sheik", "Zelda"] },
  { rank: 66, tag: "lexor", country: "US", mains: ["Fox"] },
  { rank: 67, tag: "max", country: "GB", mains: ["Sheik"] },
  { rank: 68, tag: "eve", country: "US", mains: ["Jigglypuff"] },
  { rank: 69, tag: "Holiday", country: "US", mains: ["Sheik"] },
  { rank: 70, tag: "Goodie", country: "AU", mains: ["Fox"] },
  { rank: 71, tag: "Agent", country: "US", mains: ["Fox"] },
  { rank: 72, tag: "Maher", country: "CA", mains: ["Marth"] },
  { rank: 73, tag: "Zasa", country: "US", mains: ["Jigglypuff"] },
  { rank: 74, tag: "Jude", country: "US", mains: ["Marth"] },
  { rank: 75, tag: "Grab", country: "US", mains: ["Marth"] },
  { rank: 76, tag: "Freezus", country: "US", mains: ["Fox"] },
  { rank: 77, tag: "Fudge", country: "US", mains: ["Falco"] },
  { rank: 78, tag: "OG Kid", country: "US", mains: ["Jigglypuff"] },
  { rank: 79, tag: "Gahtzu", country: "US", mains: ["Captain Falcon"] },
  { rank: 80, tag: "coffee", country: "US", mains: ["Peach"] },
  { rank: 81, tag: "Faith", country: "US", mains: ["Marth"] },
  { rank: 82, tag: "bonn", country: "US", mains: ["Pikachu"] },
  { rank: 83, tag: "Juicebox", country: "US", mains: ["Sheik"] },
  { rank: 84, tag: "TheRealThing", country: "US", mains: ["Falco"] },
  { rank: 85, tag: "Kalvar", country: "US", mains: ["Marth"] },
  { rank: 86, tag: "Ober", country: "US", mains: ["Falco"] },
  { rank: 87, tag: "M1sf1re", country: "US", mains: ["Luigi"] },
  { rank: 88, tag: "mgmg", country: "CA", mains: ["Fox", "Captain Falcon"] },
  { rank: 89, tag: "Stiv", country: "US", mains: ["Fox", "Sheik"] },
  { rank: 90, tag: "Pleeba", country: "US", mains: ["Sheik"] },
  { rank: 91, tag: "fitzy", country: "US", mains: ["Fox"] },
  { rank: 92, tag: "Jah Ridin'", country: "CH", mains: ["Luigi"] },
  { rank: 93, tag: "JoJo", country: "US", mains: ["Captain Falcon"] },
  { rank: 94, tag: "Fable", country: "US", mains: ["Sheik"] },
  { rank: 95, tag: "Daniel", country: "US", mains: ["Yoshi"] },
  { rank: 96, tag: "Balloon Day", country: "US", mains: ["Fox"] },
  { rank: 97, tag: "bonfire10", country: "US", mains: ["Sheik"] },
  { rank: 98, tag: "dz", country: "US", mains: ["Yoshi"] },
  { rank: 99, tag: "Adwan", country: "US", mains: ["Fox"] },
  { rank: 100, tag: "Louis", country: "US", mains: ["Falco"] },
];

// Pat's House 5 notable entrants (not already in other lists)
const patsHouseEntrants = [
  { tag: "Khalid", country: "US", mains: ["Jigglypuff"] },
  { tag: "Chape", country: "CL", mains: ["Fox"] },
  { tag: "Zeo", country: "US", mains: ["Captain Falcon"] },
  { tag: "salami", country: "US", mains: ["Fox"] },
  { tag: "Typhoon", country: "US", mains: ["Marth"] },
  { tag: "MOJOE", country: "US", mains: ["Fox"] },
  { tag: "Logos", country: "US", mains: ["Falco"] },
  { tag: "rainy", country: "US", mains: ["Fox"] },
  { tag: "s-f", country: "US", mains: ["Marth"] },
  { tag: "snake", country: "US", mains: ["Falco"] },
  { tag: "cliché", country: "US", mains: ["Falco"] },
  { tag: "Noire", country: "US", mains: ["Falco"] },
  { tag: "Venelox", country: "US", mains: ["Fox"] },
  { tag: "blargh257", country: "US", mains: ["Fox"] },
  { tag: "OkamiBW", country: "US", mains: ["Sheik"] },
  { tag: "ycz6", country: "US", mains: ["Samus"] },
  { tag: "Bizzarro Flame", country: "US", mains: ["Ganondorf"] },
  { tag: "Friend", country: "US", mains: ["Ice Climbers"] },
];

// Genesis X3 notable entrants (not in SSBMRank 11-100)
const genesisEntrants = [
  { tag: "Zain", country: "US", mains: ["Marth"] },
  { tag: "Cody Schwab", country: "US", mains: ["Fox"] },
  { tag: "Hungrybox", country: "US", mains: ["Jigglypuff"] },
  { tag: "Joshman", country: "AU", mains: ["Fox"] },
  { tag: "moky", country: "CA", mains: ["Fox"] },
  { tag: "Jmook", country: "US", mains: ["Sheik"] },
  { tag: "Axe", country: "US", mains: ["Pikachu"] },
  { tag: "SDJ", country: "US", mains: ["Jigglypuff"] },
  { tag: "Wizzrobe", country: "US", mains: ["Captain Falcon"] },
  { tag: "Fiction", country: "US", mains: ["Fox", "Falco"] },
  { tag: "KoDoRiN", country: "US", mains: ["Marth"] },
  { tag: "S2J", country: "US", mains: ["Captain Falcon"] },
  { tag: "SFAT", country: "US", mains: ["Fox"] },
];

async function main() {
  console.log("=== Seeding SSBMRank 2025 (11-100) ===\n");

  for (const player of ssbmrank2025) {
    await prisma.player.upsert({
      where: { tag: player.tag },
      update: {
        lastKnownRank: player.rank,
        country: player.country,
        mains: player.mains,
      },
      create: {
        tag: player.tag,
        country: player.country,
        mains: player.mains,
        lastKnownRank: player.rank,
      },
    });
    console.log(`${player.rank}. ${player.tag}`);
  }

  console.log(`\nAdded ${ssbmrank2025.length} players from SSBMRank 2025`);

  console.log("\n=== Seeding Genesis X3 Entrants ===\n");

  for (const entrant of genesisEntrants) {
    await prisma.player.upsert({
      where: { tag: entrant.tag },
      update: { country: entrant.country, mains: entrant.mains },
      create: {
        tag: entrant.tag,
        country: entrant.country,
        mains: entrant.mains,
      },
    });
    console.log(`Added: ${entrant.tag}`);
  }

  console.log("\n=== Seeding Pat's House 5 Entrants ===\n");

  for (const entrant of patsHouseEntrants) {
    await prisma.player.upsert({
      where: { tag: entrant.tag },
      update: { country: entrant.country, mains: entrant.mains },
      create: {
        tag: entrant.tag,
        country: entrant.country,
        mains: entrant.mains,
      },
    });
    console.log(`Added: ${entrant.tag}`);
  }

  console.log("\n=== Creating Genesis X3 Major ===\n");

  const genesis = await prisma.major.upsert({
    where: { id: "genesis-x3" },
    update: {},
    create: {
      id: "genesis-x3",
      name: "GENESIS X3",
      logoUrl: "https://liquipedia.net/commons/images/d/de/Genesis_X3_allmode.png",
      size: "supermajor",
      country: "US",
      location: "San Jose, California",
      startDate: new Date("2026-02-13"),
      endDate: new Date("2026-02-15"),
    },
  });

  console.log(`Created major: ${genesis.name}`);

  // Get all Genesis entrants (from both lists)
  const allGenesisTags = [
    ...genesisEntrants.map((e) => e.tag),
    ...ssbmrank2025
      .filter((p) =>
        [
          "Soonsay", "Aklo", "Salt", "Krudo", "Aura", "Ginger", "Ossify", "Magi",
          "n0ne", "RapMonster", "Khryke", "404Cray", "Ben", "Spark", "Medz",
          "Epoodle", "Preeminent", "Kevbot", "Graves",
        ].includes(p.tag)
      )
      .map((p) => p.tag),
  ];

  console.log("\n=== Associating Players with Genesis X3 ===\n");

  for (const tag of allGenesisTags) {
    const player = await prisma.player.findUnique({ where: { tag } });
    if (player) {
      await prisma.majorPlacement.upsert({
        where: {
          playerId_majorId: {
            playerId: player.id,
            majorId: genesis.id,
          },
        },
        update: {},
        create: {
          playerId: player.id,
          majorId: genesis.id,
          placement: null,
        },
      });
      console.log(`Associated: ${tag}`);
    }
  }

  console.log("\n=== Creating Pat's House 5 Major ===\n");

  const patsHouse = await prisma.major.upsert({
    where: { id: "pats-house-5" },
    update: {},
    create: {
      id: "pats-house-5",
      name: "Pat's House 5",
      logoUrl: "https://liquipedia.net/commons/images/8/87/Pat%27s_House_4_icon_allmode.png",
      size: "major",
      country: "US",
      location: "La Jolla, California",
      startDate: new Date("2026-05-02"),
      endDate: new Date("2026-05-03"),
    },
  });

  console.log(`Created major: ${patsHouse.name}`);

  // Pat's House 5 entrants
  const allPatsHouseTags = [
    ...patsHouseEntrants.map((e) => e.tag),
    // Players from other lists attending Pat's House 5
    "Zain", "Hungrybox", "Joshman", "moky", "Axe", "Jmook", "Aura", "Fiction",
    "Spark", "KoDoRiN", "Medz", "Stiv",
  ];

  console.log("\n=== Associating Players with Pat's House 5 ===\n");

  for (const tag of allPatsHouseTags) {
    const player = await prisma.player.findUnique({ where: { tag } });
    if (player) {
      await prisma.majorPlacement.upsert({
        where: {
          playerId_majorId: {
            playerId: player.id,
            majorId: patsHouse.id,
          },
        },
        update: {},
        create: {
          playerId: player.id,
          majorId: patsHouse.id,
          placement: null,
        },
      });
      console.log(`Associated: ${tag}`);
    }
  }

  console.log("\n=== Seed Complete ===");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
