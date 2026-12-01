import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client.js";

import alphabet from "../data/learning/alphabet.json";
import numbers from "../data/learning/numbers.json";
import days from "../data/learning/days.json";
import calendar from "../data/learning/calendar.json";
import greetings from "../data/learning/greetings.json";
import shapes from "../data/learning/shapes.json";
import colors from "../data/learning/colors.json";
import family from "../data/learning/family.json";
import whQuestions from "../data/learning/wh-questions.json";
import wordConcepts from "../data/learning/word-concepts.json";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const adapter = new PrismaPg({ connectionString });

const prisma = new PrismaClient({
  adapter,
});

type GestureData = {
  label: string;
  meaning: string;
  exampleUsage: string;
  displayOrder: number;
  referenceImageUrl?: string;
  referenceVideoUrl?: string;
  mainPicture?: string;
  meaningPictures?: Record<string, string | undefined>;
  exampleUsagePictures?: Record<string, string | undefined>;
};

// Pictures default to {} in the database, so empty counts as not yet filled.
const isEmpty = (pictures: unknown) =>
  !pictures || Object.keys(pictures).length === 0;

async function seedCategoryGestures(
  categoryName: string,
  gestures: GestureData[],
) {
  const category = await prisma.category.findFirst({
    where: {
      name: categoryName,
    },
  });

  if (!category) {
    throw new Error(
      `Category "${categoryName}" not found. Run the categories seeder first.`,
    );
  }

  for (const gesture of gestures) {
    // Teachers edit this content, so re-seeding only fills what's still empty.
    const existingSign = await prisma.fslGesture.findUnique({
      where: { label: gesture.label },
    });

    // Find or create the FSL gesture
    const fslGesture = await prisma.fslGesture.upsert({
      where: {
        label: gesture.label,
      },

      update: {
        meaning: existingSign?.meaning ?? gesture.meaning,
        referenceImageUrl:
          existingSign?.referenceImageUrl ?? gesture.referenceImageUrl,
        referenceVideoUrl:
          existingSign?.referenceVideoUrl ?? gesture.referenceVideoUrl,
        mainPicture: existingSign?.mainPicture ?? gesture.mainPicture,
        ...(isEmpty(existingSign?.meaningPictures) &&
          gesture.meaningPictures && { meaningPictures: gesture.meaningPictures }),
      },

      create: {
        label: gesture.label,
        meaning: gesture.meaning,
        modelClass: gesture.label,
        isValidated: false,
        referenceImageUrl: gesture.referenceImageUrl,
        referenceVideoUrl: gesture.referenceVideoUrl,
        mainPicture: gesture.mainPicture,
        meaningPictures: gesture.meaningPictures,
      },
    });

    const existingLink = await prisma.categoryGesture.findUnique({
      where: {
        categoryId_gestureId: {
          categoryId: category.id,
          gestureId: fslGesture.id,
        },
      },
    });

    // Connect the gesture to the category
    await prisma.categoryGesture.upsert({
      where: {
        categoryId_gestureId: {
          categoryId: category.id,
          gestureId: fslGesture.id,
        },
      },

      update: {
        exampleUsage: existingLink?.exampleUsage ?? gesture.exampleUsage,
        ...(isEmpty(existingLink?.exampleUsagePictures) &&
          gesture.exampleUsagePictures && {
            exampleUsagePictures: gesture.exampleUsagePictures,
          }),
        displayOrder: gesture.displayOrder,
      },

      create: {
        categoryId: category.id,
        gestureId: fslGesture.id,
        exampleUsage: gesture.exampleUsage,
        exampleUsagePictures: gesture.exampleUsagePictures,
        displayOrder: gesture.displayOrder,
      },
    });
  }

  console.log(
    `✓ ${categoryName}: ${gestures.length} gestures seeded`,
  );
}

async function main() {
  await seedCategoryGestures(
    "Alphabet",
    alphabet,
  );

  await seedCategoryGestures(
    "Numbers",
    numbers,
  );

  await seedCategoryGestures(
    "Greetings",
    greetings,
  );

  // Merge Days into Calendar.
  //
  // Calendar:
  // 1–12  = January–December
  // 13–22 = Monday–Tomorrow
  const mergedCalendarGestures: GestureData[] = [
    ...calendar,

    ...days.map((gesture, index) => ({
      ...gesture,
      displayOrder:
        calendar.length + index + 1,
    })),
  ];

  await seedCategoryGestures(
    "Calendar",
    mergedCalendarGestures,
  );

  console.log(
    "✓ Calendar: Days and months merged successfully",
  );

  await seedCategoryGestures(
    "Shapes",
    shapes,
  );

  await seedCategoryGestures(
    "Colors",
    colors,
  );

  await seedCategoryGestures(
    "Family",
    family,
  );

  await seedCategoryGestures(
    "WH Questions",
    whQuestions,
  );

  await seedCategoryGestures(
    "Word Concepts",
    wordConcepts,
  );

  console.log(
    "FSL gestures seeded successfully.",
  );
}

main()
  .catch((error) => {
    console.error(
      "Error seeding FSL gestures:",
      error,
    );

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
