<script setup>
import { reactive, ref } from "vue";
import { useRecordsStore } from "../stores/records";

const emit = defineEmits(["submitted", "view-table"]);
const store = useRecordsStore();

const form = reactive({ name: "", email: "", phone: "" });
const submitting = ref(false);
const errorMsg = ref("");

async function handleSubmit() {
  errorMsg.value = "";
  submitting.value = true;
  try {
    await store.addRecord({ ...form });
    form.name = "";
    form.email = "";
    form.phone = "";
    emit("submitted");
  } catch (e) {
    errorMsg.value =
      e?.response?.data
        ? Object.entries(e.response.data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
            .join(" · ")
        : "Something went wrong. Is the backend running?";
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="card">
    <div class="header">
      <h1>Add a record</h1>
      <button type="button" class="secondary" @click="emit('view-table')">
        View records
      </button>
    </div>
    <form @submit.prevent="handleSubmit">
      <label>
        Name
        <input v-model="form.name" type="text" required placeholder="Ada Lovelace" />
      </label>
      <label>
        Email
        <input v-model="form.email" type="email" required placeholder="ada@example.com" />
      </label>
      <label>
        Phone <span class="optional">(optional)</span>
        <input v-model="form.phone" type="text" placeholder="555-0100" />
      </label>

      <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

      <button type="submit" :disabled="submitting">
        {{ submitting ? "Saving…" : "Submit" }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 28px;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
h1 {
  margin: 0;
  font-size: 1.4rem;
}
.secondary {
  background: transparent;
  color: var(--accent);
  border: 1px solid var(--accent);
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
.secondary:hover {
  background: var(--accent);
  color: #fff;
}
form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.9rem;
  font-weight: 600;
}
.optional {
  color: var(--muted);
  font-weight: 400;
}
input {
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 1rem;
}
input:focus {
  outline: none;
  border-color: var(--accent);
}
button {
  align-self: flex-start;
  background: var(--accent);
  color: #fff;
  border: none;
  padding: 10px 22px;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}
button:hover:not(:disabled) {
  background: var(--accent-hover);
}
button:disabled {
  opacity: 0.6;
  cursor: default;
}
.error {
  color: var(--error);
  margin: 0;
  font-size: 0.9rem;
}
</style>
