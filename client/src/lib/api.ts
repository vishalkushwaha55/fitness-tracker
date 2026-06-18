import type {
  AuthResponse,
  BestRecord,
  BodyMeasurement,
  BodyWeightEntry,
  DashboardData,
  MonthlyPhotoComparison,
  NutritionEntry,
  PersonalRecord,
  Profile,
  ProgressPhoto,
  ProgressData,
  User,
  WeeklyAnalysisResponse,
  Workout,
  WorkoutTemplate
} from "../types/api";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type RequestOptions = {
  token?: string | null;
  body?: unknown;
  method?: "GET" | "POST" | "PUT" | "DELETE";
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers();
  headers.set("Content-Type", "application/json");

  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(data.message ?? "Request failed", response.status);
  }

  return data as T;
}

export const api = {
  register: (body: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body }),
  me: (token: string) => request<{ user: User }>("/auth/me", { token }),
  getProfile: (token: string) => request<{ user: User }>("/profile", { token }),
  updateProfile: (token: string, body: Partial<Profile>) =>
    request<{ profile: Profile }>("/profile", { method: "PUT", token, body }),
  getWorkouts: (token: string) => request<{ workouts: Workout[] }>("/workouts", { token }),
  createWorkout: (
    token: string,
    body: Pick<Workout, "exerciseName" | "sets" | "reps" | "weightKg" | "date">
  ) => request<{ workout: Workout }>("/workouts", { method: "POST", token, body }),
  updateWorkout: (
    token: string,
    id: string,
    body: Partial<Pick<Workout, "exerciseName" | "sets" | "reps" | "weightKg" | "date">>
  ) => request<{ workout: Workout }>(`/workouts/${id}`, { method: "PUT", token, body }),
  deleteWorkout: (token: string, id: string) =>
    request<void>(`/workouts/${id}`, { method: "DELETE", token }),
  getNutrition: (token: string) => request<{ entries: NutritionEntry[] }>("/nutrition", { token }),
  createNutrition: (
    token: string,
    body: Pick<NutritionEntry, "date" | "calories" | "proteinG" | "carbsG" | "fatsG">
  ) => request<{ entry: NutritionEntry }>("/nutrition", { method: "POST", token, body }),
  updateNutrition: (
    token: string,
    id: string,
    body: Partial<Pick<NutritionEntry, "date" | "calories" | "proteinG" | "carbsG" | "fatsG">>
  ) => request<{ entry: NutritionEntry }>(`/nutrition/${id}`, { method: "PUT", token, body }),
  deleteNutrition: (token: string, id: string) =>
    request<void>(`/nutrition/${id}`, { method: "DELETE", token }),
  getTemplates: (token: string) => request<{ templates: WorkoutTemplate[] }>("/templates", { token }),
  createTemplate: (
    token: string,
    body: Pick<WorkoutTemplate, "name" | "notes"> & {
      exercises: Array<Pick<WorkoutTemplate["exercises"][number], "exerciseName" | "sets" | "reps" | "weightKg" | "notes" | "order">>;
    }
  ) => request<{ template: WorkoutTemplate }>("/templates", { method: "POST", token, body }),
  updateTemplate: (
    token: string,
    id: string,
    body: Partial<Pick<WorkoutTemplate, "name" | "notes">> & {
      exercises?: Array<Pick<WorkoutTemplate["exercises"][number], "exerciseName" | "sets" | "reps" | "weightKg" | "notes" | "order">>;
    }
  ) => request<{ template: WorkoutTemplate }>(`/templates/${id}`, { method: "PUT", token, body }),
  deleteTemplate: (token: string, id: string) =>
    request<void>(`/templates/${id}`, { method: "DELETE", token }),
  getBodyWeights: (token: string) =>
    request<{ entries: BodyWeightEntry[]; weeklyAverage: number | null }>("/bodyweight", { token }),
  createBodyWeight: (
    token: string,
    body: Pick<BodyWeightEntry, "date" | "weightKg"> & { notes?: string | null }
  ) => request<{ entry: BodyWeightEntry }>("/bodyweight", { method: "POST", token, body }),
  updateBodyWeight: (
    token: string,
    id: string,
    body: Partial<Pick<BodyWeightEntry, "date" | "weightKg" | "notes">>
  ) => request<{ entry: BodyWeightEntry }>(`/bodyweight/${id}`, { method: "PUT", token, body }),
  deleteBodyWeight: (token: string, id: string) =>
    request<void>(`/bodyweight/${id}`, { method: "DELETE", token }),
  getMeasurements: (token: string) => request<{ measurements: BodyMeasurement[] }>("/measurements", { token }),
  createMeasurement: (
    token: string,
    body: Pick<BodyMeasurement, "date" | "armsCm" | "chestCm" | "waistCm" | "shouldersCm" | "thighsCm"> & {
      notes?: string | null;
    }
  ) => request<{ measurement: BodyMeasurement }>("/measurements", { method: "POST", token, body }),
  updateMeasurement: (
    token: string,
    id: string,
    body: Partial<Pick<BodyMeasurement, "date" | "armsCm" | "chestCm" | "waistCm" | "shouldersCm" | "thighsCm" | "notes">>
  ) => request<{ measurement: BodyMeasurement }>(`/measurements/${id}`, { method: "PUT", token, body }),
  deleteMeasurement: (token: string, id: string) =>
    request<void>(`/measurements/${id}`, { method: "DELETE", token }),
  getPhotos: (token: string) =>
    request<{ photos: ProgressPhoto[]; monthlyComparison: MonthlyPhotoComparison[] }>("/photos", { token }),
  createPhoto: (
    token: string,
    body: Pick<ProgressPhoto, "date" | "pose" | "imageUrl"> & { notes?: string | null }
  ) => request<{ photo: ProgressPhoto }>("/photos", { method: "POST", token, body }),
  updatePhoto: (
    token: string,
    id: string,
    body: Partial<Pick<ProgressPhoto, "date" | "pose" | "imageUrl" | "notes">>
  ) => request<{ photo: ProgressPhoto }>(`/photos/${id}`, { method: "PUT", token, body }),
  deletePhoto: (token: string, id: string) =>
    request<void>(`/photos/${id}`, { method: "DELETE", token }),
  getRecords: (token: string) =>
    request<{ records: PersonalRecord[]; bestByExercise: BestRecord[] }>("/records", { token }),
  createRecord: (
    token: string,
    body: Pick<PersonalRecord, "exerciseName" | "weightKg" | "reps" | "date"> & { notes?: string | null }
  ) => request<{ record: PersonalRecord }>("/records", { method: "POST", token, body }),
  updateRecord: (
    token: string,
    id: string,
    body: Partial<Pick<PersonalRecord, "exerciseName" | "weightKg" | "reps" | "date" | "notes">>
  ) => request<{ record: PersonalRecord }>(`/records/${id}`, { method: "PUT", token, body }),
  deleteRecord: (token: string, id: string) =>
    request<void>(`/records/${id}`, { method: "DELETE", token }),
  getWeeklyAnalysis: (token: string, weekStart?: string) =>
    request<WeeklyAnalysisResponse>(`/analysis/weekly${weekStart ? `?weekStart=${weekStart}` : ""}`, { token }),
  getDashboard: (token: string) => request<DashboardData>("/dashboard", { token }),
  getProgress: (token: string, days = 30) => request<ProgressData>(`/progress?days=${days}`, { token })
};
