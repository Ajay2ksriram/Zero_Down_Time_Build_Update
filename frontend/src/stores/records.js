import { defineStore } from "pinia";
import { ref } from "vue";
import client from "../api/client";

export const useRecordsStore = defineStore("records", () => {
  const records = ref([]);
  const loading = ref(false);
  const error = ref(null);

  async function fetchRecords() {
    loading.value = true;
    error.value = null;
    try {
      const { data } = await client.get("/api/records/");
      records.value = data;
    } catch (e) {
      error.value = "Failed to load records.";
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function addRecord(payload) {
    error.value = null;
    const { data } = await client.post("/api/records/", payload);
    // Keep local state in sync (newest first, matching the API ordering).
    records.value = [data, ...records.value];
    return data;
  }

  async function updateRecord(id, payload) {
    error.value = null;
    const { data } = await client.patch(`/api/records/${id}/`, payload);
    records.value = records.value.map((r) => (r.id === id ? data : r));
    return data;
  }

  async function deleteRecord(id) {
    error.value = null;
    await client.delete(`/api/records/${id}/`);
    records.value = records.value.filter((r) => r.id !== id);
  }

  return {
    records,
    loading,
    error,
    fetchRecords,
    addRecord,
    updateRecord,
    deleteRecord,
  };
});
