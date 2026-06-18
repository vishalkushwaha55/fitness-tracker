import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, Ruler, Scale, Trash2 } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { SectionHeader } from "../components/SectionHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { formatDate, formatFullDate, todayInputValue } from "../lib/format";
import type { BodyMeasurement, BodyWeightEntry, MonthlyPhotoComparison, PhotoPose, ProgressPhoto } from "../types/api";

type BodyPageProps = {
  onChanged: () => void;
};

const poses: PhotoPose[] = ["FRONT", "SIDE", "BACK"];

export function BodyPage({ onChanged }: BodyPageProps) {
  const { token } = useAuth();
  const [weights, setWeights] = useState<BodyWeightEntry[]>([]);
  const [weeklyAverage, setWeeklyAverage] = useState<number | null>(null);
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [monthlyComparison, setMonthlyComparison] = useState<MonthlyPhotoComparison[]>([]);
  const [weightForm, setWeightForm] = useState({ date: todayInputValue(), weightKg: "", notes: "" });
  const [measurementForm, setMeasurementForm] = useState({
    date: todayInputValue(),
    armsCm: "",
    chestCm: "",
    waistCm: "",
    shouldersCm: "",
    thighsCm: "",
    notes: ""
  });
  const [photoForm, setPhotoForm] = useState({
    date: todayInputValue(),
    pose: "FRONT" as PhotoPose,
    imageUrl: "",
    notes: ""
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [weightResponse, measurementResponse, photoResponse] = await Promise.all([
        api.getBodyWeights(token),
        api.getMeasurements(token),
        api.getPhotos(token)
      ]);
      setWeights(weightResponse.entries);
      setWeeklyAverage(weightResponse.weeklyAverage);
      setMeasurements(measurementResponse.measurements);
      setPhotos(photoResponse.photos);
      setMonthlyComparison(photoResponse.monthlyComparison);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load body tracking");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function saveWeight(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError("");
    try {
      await api.createBodyWeight(token, {
        date: weightForm.date,
        weightKg: Number(weightForm.weightKg),
        notes: weightForm.notes || null
      });
      setWeightForm({ date: todayInputValue(), weightKg: "", notes: "" });
      await load();
      onChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save bodyweight");
    }
  }

  async function saveMeasurement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError("");
    try {
      await api.createMeasurement(token, {
        date: measurementForm.date,
        armsCm: nullableNumber(measurementForm.armsCm),
        chestCm: nullableNumber(measurementForm.chestCm),
        waistCm: nullableNumber(measurementForm.waistCm),
        shouldersCm: nullableNumber(measurementForm.shouldersCm),
        thighsCm: nullableNumber(measurementForm.thighsCm),
        notes: measurementForm.notes || null
      });
      setMeasurementForm({
        date: todayInputValue(),
        armsCm: "",
        chestCm: "",
        waistCm: "",
        shouldersCm: "",
        thighsCm: "",
        notes: ""
      });
      await load();
      onChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save measurements");
    }
  }

  async function savePhoto(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError("");
    try {
      await api.createPhoto(token, {
        date: photoForm.date,
        pose: photoForm.pose,
        imageUrl: photoForm.imageUrl,
        notes: photoForm.notes || null
      });
      setPhotoForm({ date: todayInputValue(), pose: "FRONT", imageUrl: "", notes: "" });
      await load();
      onChanged();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save photo");
    }
  }

  async function deleteWeight(id: string) {
    if (!token) return;
    await api.deleteBodyWeight(token, id);
    await load();
    onChanged();
  }

  async function deletePhoto(id: string) {
    if (!token) return;
    await api.deletePhoto(token, id);
    await load();
  }

  async function handlePhotoFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setPhotoForm((current) => ({ ...current, imageUrl: dataUrl }));
  }

  const weightPoints = [...weights]
    .reverse()
    .map((entry) => ({ ...entry, label: formatDate(entry.date), weight: entry.weightKg }));
  const latestMeasurement = measurements[0];

  return (
    <div className="space-y-5">
      <SectionHeader title="Body Tracking" subtitle="Scale weight, measurements, and progress photos" />

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="panel p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="label">Daily weight</p>
              <h2 className="mt-1 text-lg font-bold text-zinc-950 dark:text-white">
                {weights[0] ? `${weights[0].weightKg} kg` : "No entries"}
              </h2>
            </div>
            <div className="rounded-lg bg-brand-50 px-3 py-2 text-right text-sm text-brand-700 dark:bg-brand-500/10 dark:text-brand-100">
              <p className="label">7-day avg</p>
              <p className="font-bold">{weeklyAverage ? `${weeklyAverage.toFixed(1)} kg` : "Not set"}</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightPoints} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d4d4d8" opacity={0.35} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={48} domain={["dataMin - 1", "dataMax + 1"]} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #d4d4d8" }} />
                <Line type="monotone" dataKey="weight" stroke="#0d9488" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_1.2fr_auto]" onSubmit={saveWeight}>
            <input
              className="field"
              onChange={(event) => setWeightForm((current) => ({ ...current, date: event.target.value }))}
              required
              type="date"
              value={weightForm.date}
            />
            <input
              className="field"
              min="25"
              onChange={(event) => setWeightForm((current) => ({ ...current, weightKg: event.target.value }))}
              placeholder="kg"
              required
              step="0.1"
              type="number"
              value={weightForm.weightKg}
            />
            <input
              className="field"
              onChange={(event) => setWeightForm((current) => ({ ...current, notes: event.target.value }))}
              placeholder="Notes"
              value={weightForm.notes}
            />
            <Button icon={<Scale className="h-4 w-4" />}>Save</Button>
          </form>
          <div className="mt-4 space-y-2">
            {weights.slice(0, 5).map((entry) => (
              <div className="flex items-center justify-between rounded-lg bg-zinc-100 px-3 py-2 text-sm dark:bg-zinc-800" key={entry.id}>
                <span>{formatFullDate(entry.date)}</span>
                <span className="font-semibold">{entry.weightKg} kg</span>
                <button className="text-zinc-400 hover:text-rose-600" title="Delete weight" aria-label="Delete weight" type="button" onClick={() => deleteWeight(entry.id)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="label">Measurements</p>
              <h2 className="mt-1 text-lg font-bold text-zinc-950 dark:text-white">
                {latestMeasurement ? formatFullDate(latestMeasurement.date) : "No entries"}
              </h2>
            </div>
            <Ruler className="h-5 w-5 text-brand-600" aria-hidden="true" />
          </div>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={saveMeasurement}>
            <input className="field sm:col-span-2" onChange={(event) => setMeasurementForm((current) => ({ ...current, date: event.target.value }))} required type="date" value={measurementForm.date} />
            {[
              ["armsCm", "Arms cm"],
              ["chestCm", "Chest cm"],
              ["waistCm", "Waist cm"],
              ["shouldersCm", "Shoulders cm"],
              ["thighsCm", "Thighs cm"]
            ].map(([key, label]) => (
              <input
                className="field"
                key={key}
                min="1"
                onChange={(event) => setMeasurementForm((current) => ({ ...current, [key]: event.target.value }))}
                placeholder={label}
                step="0.1"
                type="number"
                value={measurementForm[key as keyof typeof measurementForm]}
              />
            ))}
            <input className="field sm:col-span-2" onChange={(event) => setMeasurementForm((current) => ({ ...current, notes: event.target.value }))} placeholder="Notes" value={measurementForm.notes} />
            <Button className="sm:col-span-2" icon={<Ruler className="h-4 w-4" />}>Save Measurements</Button>
          </form>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            {latestMeasurement ? (
              [
                ["Arms", latestMeasurement.armsCm],
                ["Chest", latestMeasurement.chestCm],
                ["Waist", latestMeasurement.waistCm],
                ["Shoulders", latestMeasurement.shouldersCm],
                ["Thighs", latestMeasurement.thighsCm]
              ].map(([label, value]) => (
                <div className="rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800" key={label}>
                  <p className="label">{label}</p>
                  <p className="mt-1 font-bold">{value ? `${value} cm` : "-"}</p>
                </div>
              ))
            ) : (
              <div className="col-span-full">
                <EmptyState icon={Ruler} title="No measurements" text="Saved measurements will appear here." />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="panel p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="label">Progress photos</p>
            <h2 className="mt-1 text-lg font-bold text-zinc-950 dark:text-white">{photos.length} photos</h2>
          </div>
          <Camera className="h-5 w-5 text-brand-600" aria-hidden="true" />
        </div>
        <form className="grid gap-3 md:grid-cols-[1fr_0.8fr_1.3fr_1fr_auto]" onSubmit={savePhoto}>
          <input className="field" onChange={(event) => setPhotoForm((current) => ({ ...current, date: event.target.value }))} required type="date" value={photoForm.date} />
          <select className="field" onChange={(event) => setPhotoForm((current) => ({ ...current, pose: event.target.value as PhotoPose }))} value={photoForm.pose}>
            {poses.map((pose) => (
              <option key={pose} value={pose}>{pose.toLowerCase()}</option>
            ))}
          </select>
          <input className="field" accept="image/*" onChange={handlePhotoFile} required={!photoForm.imageUrl} type="file" />
          <input className="field" onChange={(event) => setPhotoForm((current) => ({ ...current, notes: event.target.value }))} placeholder="Notes" value={photoForm.notes} />
          <Button icon={<Camera className="h-4 w-4" />}>Save</Button>
        </form>
        {photoForm.imageUrl ? (
          <img className="mt-4 h-32 w-24 rounded-lg object-cover" src={photoForm.imageUrl} alt="Selected progress" />
        ) : null}

        <div className="mt-6 space-y-5">
          {loading ? (
            <div className="h-56 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          ) : monthlyComparison.length === 0 ? (
            <EmptyState icon={Camera} title="No photos" text="Monthly comparisons will appear here." />
          ) : (
            monthlyComparison.map((month) => (
              <div key={month.month}>
                <h3 className="mb-3 font-semibold text-zinc-950 dark:text-white">{month.month}</h3>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {(["front", "side", "back"] as const).map((pose) => {
                    const photo = month[pose];
                    return (
                      <div className="overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800" key={pose}>
                        {photo ? (
                          <div className="relative">
                            <img className="aspect-[3/4] w-full object-cover" src={photo.imageUrl} alt={`${pose} ${month.month}`} />
                            <button className="absolute right-2 top-2 rounded-lg bg-black/60 p-1.5 text-white" title="Delete photo" aria-label="Delete photo" type="button" onClick={() => deletePhoto(photo.id)}>
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex aspect-[3/4] items-center justify-center text-xs uppercase text-zinc-400">{pose}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function nullableNumber(value: string) {
  return value === "" ? null : Number(value);
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
