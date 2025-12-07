<script lang="ts">
  import { onMount } from "svelte";
  import {
    getExercises,
    createExercise,
    getSessions,
    createSession,
    addSetToSession,
    type Exercise,
    type WorkoutSession,
  } from "./lib/api";

  let exercises: Exercise[] = [];
  let sessions: WorkoutSession[] = [];
  let selectedSessionId: string | null = null;
  let loading = false;
  let error: string | null = null;

  // New exercise form
  let newExerciseName = "";
  let newExerciseMuscleGroups = "";
  let newExerciseEquipment = "";
  let newExerciseNotes = "";

  // New session form
  let newSessionTitle = "";
  let newSessionDate = "";
  let newSessionNotes = "";

  // New set form
  let setExerciseId = "";
  let setWeight: number | "" = "";
  let setReps: number | "" = "";
  let setNotes = "";

  async function loadData() {
    loading = true;
    error = null;
    try {
      const [exList, sessList] = await Promise.all([
        getExercises(),
        getSessions(),
      ]);
      exercises = exList;
      sessions = sessList;

      if (!selectedSessionId && sessions.length > 0) {
        selectedSessionId = sessions[0].id;
      }
    } catch (e) {
      error = e instanceof Error ? e.message : "Failed to load data";
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    loadData();
  });

  async function handleCreateExercise(event: SubmitEvent) {
    event.preventDefault();
    error = null;

    const name = newExerciseName.trim();
    if (!name) {
      error = "Exercise name is required";
      return;
    }

    const muscleGroups = newExerciseMuscleGroups
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    try {
      const created = await createExercise({
        name,
        muscleGroups,
        equipment: newExerciseEquipment || undefined,
        notes: newExerciseNotes || undefined,
      });

      exercises = [...exercises, created];
      newExerciseName = "";
      newExerciseMuscleGroups = "";
      newExerciseEquipment = "";
      newExerciseNotes = "";
    } catch (e) {
      error = e instanceof Error ? e.message : "Failed to create exercise";
    }
  }

  async function handleCreateSession(event: SubmitEvent) {
    event.preventDefault();
    error = null;

    try {
      const created = await createSession({
        title: newSessionTitle || undefined,
        date: newSessionDate || undefined,
        notes: newSessionNotes || undefined,
      });

      sessions = [created, ...sessions];
      selectedSessionId = created.id;
      newSessionTitle = "";
      newSessionDate = "";
      newSessionNotes = "";
    } catch (e) {
      error = e instanceof Error ? e.message : "Failed to create session";
    }
  }

  async function handleAddSet(event: SubmitEvent) {
    event.preventDefault();
    error = null;

    if (!selectedSessionId) {
      error = "Select a session first";
      return;
    }

    if (!setExerciseId) {
      error = "Select an exercise for the set";
      return;
    }

    try {
      await addSetToSession(selectedSessionId, {
        exerciseId: setExerciseId,
        weight: setWeight === "" ? undefined : Number(setWeight),
        reps: setReps === "" ? undefined : Number(setReps),
        notes: setNotes || undefined,
      });

      // Clear form
      setExerciseId = "";
      setWeight = "";
      setReps = "";
      setNotes = "";
    } catch (e) {
      error = e instanceof Error ? e.message : "Failed to add set";
    }
  }
</script>

<main>
  <h1>Workout Tracker</h1>

  {#if error}
    <div class="error">
      {error}
    </div>
  {/if}

  {#if loading}
    <p>Loading...</p>
  {/if}

  <section class="layout">
    <!-- Exercises -->
    <div class="panel">
      <h2>Exercises</h2>

      <form on:submit={handleCreateExercise}>
        <div class="field">
          <label>
            Name
            <input bind:value={newExerciseName} required />
          </label>
        </div>

        <div class="field">
          <label>
            Muscle groups (comma separated)
            <input bind:value={newExerciseMuscleGroups} />
          </label>
        </div>

        <div class="field">
          <label>
            Equipment
            <input bind:value={newExerciseEquipment} />
          </label>
        </div>

        <div class="field">
          <label>
            Notes
            <textarea bind:value={newExerciseNotes} />
          </label>
        </div>

        <button type="submit">Add Exercise</button>
      </form>

      <ul class="list">
        {#each exercises as ex}
          <li>
            <strong>{ex.name}</strong>
            {#if ex.muscleGroups.length}
              <span> ({ex.muscleGroups.join(", ")})</span>
            {/if}
            {#if ex.equipment}
              <span> - {ex.equipment}</span>
            {/if}
          </li>
        {/each}
      </ul>
    </div>

    <!-- Sessions -->
    <div class="panel">
      <h2>Sessions</h2>

      <form on:submit={handleCreateSession}>
        <div class="field">
          <label>
            Title
            <input bind:value={newSessionTitle} />
          </label>
        </div>

        <div class="field">
          <label>
            Date
            <input type="date" bind:value={newSessionDate} />
          </label>
        </div>

        <div class="field">
          <label>
            Notes
            <textarea bind:value={newSessionNotes} />
          </label>
        </div>

        <button type="submit">Add Session</button>
      </form>

      <ul class="list">
        {#each sessions as s}
          <li>
            <label>
              <input
                type="radio"
                name="selectedSession"
                value={s.id}
                bind:group={selectedSessionId}
              />
              <strong>{s.title ?? "Untitled"}</strong>
              {" "}
              ({new Date(s.date).toLocaleDateString()})
            </label>
          </li>
        {/each}
      </ul>
    </div>

    <!-- Add Set -->
    <div class="panel">
      <h2>Add Set</h2>

      {#if !selectedSessionId}
        <p>Select a session on the left.</p>
      {:else}
        <form on:submit={handleAddSet}>
          <div class="field">
            <label>
              Exercise
              <select bind:value={setExerciseId}>
                <option value="">Select exercise</option>
                {#each exercises as ex}
                  <option value={ex.id}>
                    {ex.name}
                  </option>
                {/each}
              </select>
            </label>
          </div>

          <div class="field">
            <label>
              Weight
              <input type="number" step="0.5" bind:value={setWeight} />
            </label>
          </div>

          <div class="field">
            <label>
              Reps
              <input type="number" step="1" bind:value={setReps} />
            </label>
          </div>

          <div class="field">
            <label>
              Notes
              <textarea bind:value={setNotes} />
            </label>
          </div>

          <button type="submit">Add Set</button>
        </form>
      {/if}
    </div>
  </section>
</main>

<style>
  main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem;
    font-family:
      system-ui,
      -apple-system,
      BlinkMacSystemFont,
      "Segoe UI",
      sans-serif;
  }

  h1 {
    margin-bottom: 1.5rem;
  }

  .layout {
    display: flex;
    gap: 2rem;
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .panel {
    flex: 1 1 300px;
    border: 1px solid #444;
    padding: 1rem;
    border-radius: 8px;
  }

  .field {
    margin-bottom: 0.75rem;
  }

  input,
  textarea,
  select {
    display: block;
    width: 100%;
    margin-top: 0.25rem;
  }

  .list {
    list-style: none;
    padding: 0;
    margin-top: 0.75rem;
  }

  .list li + li {
    margin-top: 0.25rem;
  }

  button {
    margin-top: 0.5rem;
  }

  .error {
    color: red;
    margin-bottom: 1rem;
  }
</style>
