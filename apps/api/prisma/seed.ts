import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/database/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed business categories.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const categories = [
  {
    code: "GROCERIES",
    name: "Groceries and Supermarkets",
    description: "Food, household essentials, and supermarket retail.",
  },
  {
    code: "FASHION",
    name: "Fashion and Apparel",
    description: "Clothing, footwear, accessories, and fashion retail.",
  },
  {
    code: "ELECTRONICS",
    name: "Electronics and Technology",
    description: "Consumer electronics, computers, phones, and accessories.",
  },
  {
    code: "HEALTH_BEAUTY",
    name: "Health and Beauty",
    description: "Beauty products, cosmetics, and personal care retail.",
  },
  {
    code: "HOME_LIVING",
    name: "Home and Living",
    description: "Furniture, homeware, decor, and household products.",
  },
  {
    code: "HARDWARE",
    name: "Hardware and Construction",
    description: "Building materials, tools, and construction supplies.",
  },
  {
    code: "AUTOMOTIVE",
    name: "Automotive",
    description: "Vehicle parts, accessories, and automotive supplies.",
  },
  {
    code: "AGRICULTURE",
    name: "Agriculture and Farm Supplies",
    description: "Agricultural inputs, equipment, and farm supplies.",
  },
  {
    code: "FOOD_BEVERAGE",
    name: "Food and Beverage",
    description: "Restaurants, cafes, food outlets, and beverage retail.",
  },
  {
    code: "GENERAL_MERCHANDISE",
    name: "General Merchandise",
    description: "Retail businesses selling a variety of product types.",
  },
] as const;

async function main(): Promise<void> {
  for (const category of categories) {
    await prisma.businessCategory.upsert({
      where: { code: category.code },
      update: {
        name: category.name,
        description: category.description,
        isActive: true,
      },
      create: {
        ...category,
        isActive: true,
      },
    });
  }

  console.info(`Seeded ${categories.length} business categories.`);
}

main()
  .catch((error: unknown) => {
    console.error("Business category seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
