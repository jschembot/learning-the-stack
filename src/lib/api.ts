const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001";

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Request failed: ${res.status} ${res.statusText} ${text}`
    );
  }

  return res.json() as Promise<T>;
}

export type Exercise = {
  id: string;
  name: string;
  muscleGroups: string[];
  equipment: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type WorkoutSession = {
  id: string;
  title: string | null;
  date: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type WorkoutSet = {
  id: string;
  sessionId: string;
  exerciseId: string;
  setIndex: number;
  weight: number | null;
  reps: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  exercise?: Exercise;
};


// EXERCISES -------------------------------------

export function getExercises() {
  return request<Exercise[]>("/exercises");
}

export function createExercise(input: {
  name: string;
  muscleGroups: string[];
  equipment?: string;
  notes?: string;
}) {
  return request<Exercise>("/exercises", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

// SESSIONS --------------------------------------

export function getSessions() {
  return request<WorkoutSession[]>("/sessions");
}

export function createSession(input: {
  title?: string;
  date?: string;
  notes?: string;
}) {
  return request<WorkoutSession>("/sessions", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function getSessionWithSets(id: string) {
  return request<WorkoutSession & { sets: WorkoutSet[] }>(
    `/sessions/${id}`
  );
}

export function addSetToSession(
  sessionId: string,
  input: {
    exerciseId: string;
    weight?: number;
    reps?: number;
    notes?: string;
  }
) {
  return request<WorkoutSet>(`/sessions/${sessionId}/sets`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}
