export type FitnessGoal = "LOSE_WEIGHT" | "BUILD_MUSCLE" | "MAINTAIN" | "ENDURANCE" | "GENERAL";
export type PhotoPose = "FRONT" | "SIDE" | "BACK";

export type Profile = {
  id: string;
  userId: string;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  fitnessGoal: FitnessGoal;
  calorieGoal: number;
  proteinGoal: number;
  createdAt: string;
  updatedAt: string;
};

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  profile: Profile | null;
};

export type AuthResponse = {
  user: User;
  token: string;
};

export type Workout = {
  id: string;
  userId: string;
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg: number;
  date: string;
  createdAt: string;
  updatedAt: string;
};

export type NutritionEntry = {
  id: string;
  userId: string;
  date: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  createdAt: string;
  updatedAt: string;
};

export type DashboardData = {
  currentWeight: number | null;
  weeklyAverageWeight: number | null;
  workoutStreak: number;
  todayWorkouts: number;
  newPrsThisWeek: number;
  latestWeeklySummary: string | null;
  calories: {
    consumed: number;
    goal: number;
    percentage: number;
  };
  protein: {
    consumed: number;
    goal: number;
    percentage: number;
  };
  macros: {
    carbsG: number;
    fatsG: number;
  };
};

export type WorkoutTemplateExercise = {
  id: string;
  templateId: string;
  exerciseName: string;
  sets: number;
  reps: number;
  weightKg: number | null;
  notes: string | null;
  order: number;
};

export type WorkoutTemplate = {
  id: string;
  userId: string;
  name: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  exercises: WorkoutTemplateExercise[];
};

export type BodyWeightEntry = {
  id: string;
  userId: string;
  date: string;
  weightKg: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BodyMeasurement = {
  id: string;
  userId: string;
  date: string;
  armsCm: number | null;
  chestCm: number | null;
  waistCm: number | null;
  shouldersCm: number | null;
  thighsCm: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProgressPhoto = {
  id: string;
  userId: string;
  date: string;
  pose: PhotoPose;
  imageUrl: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MonthlyPhotoComparison = {
  month: string;
  front?: ProgressPhoto;
  side?: ProgressPhoto;
  back?: ProgressPhoto;
};

export type PersonalRecord = {
  id: string;
  userId: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  oneRepMaxKg: number;
  date: string;
  notes: string | null;
  isNewPr: boolean;
  createdAt: string;
  updatedAt: string;
};

export type BestRecord = {
  exerciseName: string;
  oneRepMaxKg: number;
};

export type WeeklyAnalysis = {
  id: string;
  userId: string;
  weekStart: string;
  weightRateKgPerWeek: number | null;
  proteinConsistency: number;
  workoutConsistency: number;
  strengthProgression: number;
  summary: string;
  weightTrend: string;
  proteinInsight: string;
  workoutInsight: string;
  strengthInsight: string;
  createdAt: string;
  updatedAt: string;
};

export type WeeklyAnalysisResponse = {
  analysis: WeeklyAnalysis;
  metrics: {
    currentAverageWeight: number | null;
    previousAverageWeight: number | null;
    proteinDaysHit: number;
    workoutDays: number;
    newPrs: number;
  };
};

export type ProgressPoint = {
  date: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  workoutVolume: number;
  workoutCount: number;
  weightKg: number | null;
};

export type ProgressData = {
  goals: {
    calorieGoal: number;
    proteinGoal: number;
    fitnessGoal: FitnessGoal;
  };
  points: ProgressPoint[];
};
