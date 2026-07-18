<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRecordsStore } from "../stores/records";

const emit = defineEmits(["add-another"]);
const store = useRecordsStore();

const deletingId = ref(null);
const editingId = ref(null);
const savingId = ref(null);
const editForm = reactive({ name: "", email: "", phone: "" });

onMounted(() => {
  // Refresh from the server so the table reflects everyone's records.
  store.fetchRecords();
});

function formatDate(iso) {
  return new Date(iso).toLocaleString();
}

function startEdit(record) {
  editingId.value = record.id;
  editForm.name = record.name;
  editForm.email = record.email;
  editForm.phone = record.phone || "";
}

function cancelEdit() {
  editingId.value = null;
}

async function saveEdit(id) {
  savingId.value = id;
  try {
    await store.updateRecord(id, { ...editForm });
    editingId.value = null;
  } catch (e) {
    alert("Failed to save. Check the fields and that the backend is running.");
  } finally {
    savingId.value = null;
  }
}

async function handleDelete(record) {
  if (!confirm(`Delete ${record.name}?`)) return;
  deletingId.value = record.id;
  try {
    await store.deleteRecord(record.id);
  } catch (e) {
    alert("Failed to delete. Is the backend running?");
  } finally {
    deletingId.value = null;
  }
}
</script>

<template>
  <div class="card">
    <div class="header">
      <h1>Records</h1>
      <button class="secondary" @click="emit('add-another')">+ Add another</button>
    </div>

    <p v-if="store.loading" class="muted">Loading…</p>
    <p v-else-if="store.error" class="error">{{ store.error }}</p>
    <p v-else-if="store.records.length === 0" class="muted">No records yet.</p>

    <table v-else>
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Phone</th>
          <th>Created</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in store.records" :key="r.id">
          <template v-if="editingId === r.id">
            <td><input v-model="editForm.name" type="text" /></td>
            <td><input v-model="editForm.email" type="email" /></td>
            <td><input v-model="editForm.phone" type="text" placeholder="—" /></td>
            <td class="muted">{{ formatDate(r.created_at) }}</td>
            <td class="actions">
              <button
                class="save"
                :disabled="savingId === r.id"
                @click="saveEdit(r.id)"
              >
                {{ savingId === r.id ? "Saving…" : "Save" }}
              </button>
              <button class="cancel" @click="cancelEdit">Cancel</button>
            </td>
          </template>
          <template v-else>
            <td>{{ r.name }}</td>
            <td>{{ r.email }}</td>
            <td>{{ r.phone || "—" }}</td>
            <td class="muted">{{ formatDate(r.created_at) }}</td>
            <td class="actions">
              <button class="edit" @click="startEdit(r)">Edit</button>
              <button
                class="delete"
                :disabled="deletingId === r.id"
                @click="handleDelete(r)"
              >
                {{ deletingId === r.id ? "Deleting…" : "Delete" }}
              </button>
            </td>
          </template>
        </tr>
      </tbody>
    </table>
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
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
  font-size: 0.95rem;
}
th {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--muted);
}
td input {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 0.9rem;
}
td input:focus {
  outline: none;
  border-color: var(--accent);
}
.muted {
  color: var(--muted);
}
.error {
  color: var(--error);
}
.actions {
  text-align: right;
  white-space: nowrap;
}
.actions button + button {
  margin-left: 6px;
}
.edit,
.save,
.cancel,
.delete {
  padding: 5px 12px;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid;
  background: transparent;
}
.edit {
  color: var(--accent);
  border-color: var(--accent);
}
.edit:hover {
  background: var(--accent);
  color: #fff;
}
.save {
  color: #fff;
  background: var(--accent);
  border-color: var(--accent);
}
.save:hover:not(:disabled) {
  background: var(--accent-hover);
}
.cancel {
  color: var(--muted);
  border-color: var(--border);
}
.cancel:hover {
  background: var(--bg);
}
.delete {
  color: var(--error);
  border-color: var(--error);
}
.delete:hover:not(:disabled) {
  background: var(--error);
  color: #fff;
}
button:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
