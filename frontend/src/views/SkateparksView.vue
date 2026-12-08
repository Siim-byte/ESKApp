<script setup lang="ts">
import { ref } from 'vue'
import SkateparkList from '../components/skatepark/SkateparksList.vue';
import SkateparkDetails from '../components/skatepark/SkateparkDetails.vue';
import SkateparkForm from '../components/skatepark/SkateparkForm.vue'
import SkateparkMap from '../components/skatepark/SkateparkMap.vue'
import { skateparksServices } from "../services/skateparksServices.ts";
import { currentUser } from "../services/authenticationsServices";
import SkateparkComments from '../components/skatepark/SkateparkComments.vue'

const selectedSkateparkId = ref<string | null>(null)
const editing = ref(false)
const listVersion = ref(0)
const detailsVersion = ref(0)
const error = ref("")
const pickedCoord = ref<{ lat: string, lon: string} | null>(null)

function selectSkatepark(id: string) {
    selectedSkateparkId.value = id
  editing.value = false
}

function handlePickLocation(coords: { lat: string; lon: string }) {
  if (editing.value && !selectedSkateparkId.value) {
    pickedCoord.value = coords
  }
}

function createSkatepark() {
    selectedSkateparkId.value = null
    pickedCoord.value = null
  editing.value = true
  
}

function skateparkSaved() {
  editing.value = false
  pickedCoord.value = null
  listVersion.value++
  detailsVersion.value++
}

async function deleteSkatepark() {
  if (!selectedSkateparkId.value) return
  if (!confirm("Delete this skatepark?")) return

  error.value = ""

  try {
    await skateparksServices.delete(selectedSkateparkId.value)
    selectedSkateparkId.value = null
    editing.value = false
    listVersion.value++
  } catch (err) {
    error.value = "Cannot delete this skatepark"
    console.error(err)
  }
}
</script>

<template>
  <main class="skateparks-layout">
    <SkateparkMap
      :key="listVersion"
      class="map-pane"
      :picked-location="editing && !selectedSkateparkId ? pickedCoord : null"
      @select="selectSkatepark"
      @pick-location="handlePickLocation"
    />

    <aside class="sidebar">
      <button
        v-if="currentUser?.Role === 'admin'"
        id="CreateSkatepark"
        @click="createSkatepark"
      > Add skatepark </button>
      
      <p v-if="error">{{ error }}</p>

      <SkateparkList :key="listVersion" @select="selectSkatepark" />

      <section v-if="selectedSkateparkId && !editing">
        <SkateparkComments :key="selectedSkateparkId" :skatepark-id="selectedSkateparkId" />
        <SkateparkDetails
          :key="`${selectedSkateparkId}-${detailsVersion}`"
          :skatepark-id="selectedSkateparkId"
        />
        <button
          v-if="currentUser?.Role === 'admin'"
          id="EditSkatepark"
          @click="editing = true"
        >
          Edit
        </button>
        <button
          v-if="currentUser?.Role === 'admin'"
          id="DeleteSkatepark"
          @click="deleteSkatepark"
        >
          Delete
        </button>
      </section>

      <section v-if="editing">
        <button @click="editing = false">Cancel edit</button>
        <SkateparkForm
          :skatepark-id="selectedSkateparkId"
          :picked-coords="pickedCoord"
          @saved="skateparkSaved"
        />
      </section>
    </aside>
  </main>
</template>

<style scoped>
.skateparks-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  padding: 1rem;
  align-items: start;
}
.map-pane {
  position: sticky;
  top: 1rem;
  height: calc(100vh - 80px);
}
.sidebar {
  min-width: 0;
  max-height: calc(100vh - 80px);
  overflow-y: auto;
}
@media (max-width: 900px) {
  .skateparks-layout {
    grid-template-columns: 1fr;
  }
  .map-pane {
    position: static;
    height: 60vh;
  }
  .sidebar {
    max-height: none;
  }
}
</style>