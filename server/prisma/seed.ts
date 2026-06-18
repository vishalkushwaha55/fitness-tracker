import { PrismaClient, FitnessGoal } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@fittrack.dev" },
    update: {},
    create: {
      email: "demo@fittrack.dev",
      name: "Demo Athlete",
      passwordHash,
      profile: {
        create: {
          age: 31,
          heightCm: 178,
          weightKg: 78.5,
          fitnessGoal: FitnessGoal.BUILD_MUSCLE,
          calorieGoal: 2600,
          proteinGoal: 170
        }
      }
    }
  });

  await prisma.workout.createMany({
    data: [
      { userId: user.id, exerciseName: "Back Squat", sets: 5, reps: 5, weightKg: 110, date: new Date() },
      { userId: user.id, exerciseName: "Bench Press", sets: 4, reps: 8, weightKg: 82.5, date: new Date() },
      { userId: user.id, exerciseName: "Deadlift", sets: 3, reps: 5, weightKg: 150, date: new Date(Date.now() - 86400000) }
    ],
    skipDuplicates: true
  });

  await prisma.nutritionEntry.createMany({
    data: [
      { userId: user.id, calories: 740, proteinG: 54, carbsG: 82, fatsG: 18, date: new Date() },
      { userId: user.id, calories: 680, proteinG: 48, carbsG: 72, fatsG: 21, date: new Date() }
    ],
    skipDuplicates: true
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
