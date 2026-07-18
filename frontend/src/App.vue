<script setup>
import { ref } from "vue";
import RecordForm from "./components/RecordForm.vue";
import RecordTable from "./components/RecordTable.vue";

// "form" | "table" — the whole app is this one view switch.
const view = ref("form");
</script>

<template>
  <RecordForm
    v-if="view === 'form'"
    @submitted="view = 'table'"
    @view-table="view = 'table'"
  />
  <RecordTable v-else @add-another="view = 'form'" />
</template>
