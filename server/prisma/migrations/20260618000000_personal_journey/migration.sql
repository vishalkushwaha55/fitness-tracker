CREATE TYPE "PhotoPose" AS ENUM ('FRONT', 'SIDE', 'BACK');

CREATE TABLE "WorkoutTemplate" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "WorkoutTemplate_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WorkoutTemplateExercise" (
  "id" TEXT NOT NULL,
  "templateId" TEXT NOT NULL,
  "exerciseName" TEXT NOT NULL,
  "sets" INTEGER NOT NULL,
  "reps" INTEGER NOT NULL,
  "weightKg" DOUBLE PRECISION,
  "notes" TEXT,
  "order" INTEGER NOT NULL,

  CONSTRAINT "WorkoutTemplateExercise_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "BodyWeightEntry" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL,
  "weightKg" DOUBLE PRECISION NOT NULL,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "BodyWeightEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ProgressPhoto" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL,
  "pose" "PhotoPose" NOT NULL,
  "imageUrl" TEXT NOT NULL,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "ProgressPhoto_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "BodyMeasurement" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL,
  "armsCm" DOUBLE PRECISION,
  "chestCm" DOUBLE PRECISION,
  "waistCm" DOUBLE PRECISION,
  "shouldersCm" DOUBLE PRECISION,
  "thighsCm" DOUBLE PRECISION,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "BodyMeasurement_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PersonalRecord" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "exerciseName" TEXT NOT NULL,
  "weightKg" DOUBLE PRECISION NOT NULL,
  "reps" INTEGER NOT NULL,
  "oneRepMaxKg" DOUBLE PRECISION NOT NULL,
  "date" TIMESTAMP(3) NOT NULL,
  "notes" TEXT,
  "isNewPr" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "PersonalRecord_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WeeklyAnalysis" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "weekStart" TIMESTAMP(3) NOT NULL,
  "weightRateKgPerWeek" DOUBLE PRECISION,
  "proteinConsistency" DOUBLE PRECISION NOT NULL,
  "workoutConsistency" DOUBLE PRECISION NOT NULL,
  "strengthProgression" DOUBLE PRECISION NOT NULL,
  "summary" TEXT NOT NULL,
  "weightTrend" TEXT NOT NULL,
  "proteinInsight" TEXT NOT NULL,
  "workoutInsight" TEXT NOT NULL,
  "strengthInsight" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "WeeklyAnalysis_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "WorkoutTemplate_userId_idx" ON "WorkoutTemplate"("userId");
CREATE INDEX "WorkoutTemplateExercise_templateId_idx" ON "WorkoutTemplateExercise"("templateId");
CREATE UNIQUE INDEX "BodyWeightEntry_userId_date_key" ON "BodyWeightEntry"("userId", "date");
CREATE INDEX "BodyWeightEntry_userId_date_idx" ON "BodyWeightEntry"("userId", "date");
CREATE INDEX "ProgressPhoto_userId_date_idx" ON "ProgressPhoto"("userId", "date");
CREATE INDEX "ProgressPhoto_userId_pose_date_idx" ON "ProgressPhoto"("userId", "pose", "date");
CREATE UNIQUE INDEX "BodyMeasurement_userId_date_key" ON "BodyMeasurement"("userId", "date");
CREATE INDEX "BodyMeasurement_userId_date_idx" ON "BodyMeasurement"("userId", "date");
CREATE INDEX "PersonalRecord_userId_exerciseName_date_idx" ON "PersonalRecord"("userId", "exerciseName", "date");
CREATE INDEX "PersonalRecord_userId_isNewPr_date_idx" ON "PersonalRecord"("userId", "isNewPr", "date");
CREATE UNIQUE INDEX "WeeklyAnalysis_userId_weekStart_key" ON "WeeklyAnalysis"("userId", "weekStart");
CREATE INDEX "WeeklyAnalysis_userId_weekStart_idx" ON "WeeklyAnalysis"("userId", "weekStart");

ALTER TABLE "WorkoutTemplate" ADD CONSTRAINT "WorkoutTemplate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WorkoutTemplateExercise" ADD CONSTRAINT "WorkoutTemplateExercise_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "WorkoutTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BodyWeightEntry" ADD CONSTRAINT "BodyWeightEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProgressPhoto" ADD CONSTRAINT "ProgressPhoto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BodyMeasurement" ADD CONSTRAINT "BodyMeasurement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PersonalRecord" ADD CONSTRAINT "PersonalRecord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WeeklyAnalysis" ADD CONSTRAINT "WeeklyAnalysis_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
