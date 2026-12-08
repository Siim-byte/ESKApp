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
    <main>
      <h1>Skateparks!</h1>
      <button id="CreateSkatepark" v-if="currentUser?.Role === 'admin'" @click="createSkatepark">Add skatepark</button>
      <p v-if="error">{{ error }}</p>
      <p>
        <SkateparkMap
        :key="listVersion"
        :picked-location="editing && !selectedSkateparkId ? pickedCoord : null"
        @select="selectSkatepark" 
        @pick-location="handlePickLocation" />
        <SkateparkList 
          :key="listVersion"
          @select="selectSkatepark" />
  
        <section v-if="selectedSkateparkId && !editing">
          <SkateparkComments :key="selectedSkateparkId" :skatepark-id="selectedSkateparkId" />
          <SkateparkDetails 
            :key="`${selectedSkateparkId}-${detailsVersion}`"
            :skatepark-id="selectedSkateparkId" />
          <button id="EditSkatepark" v-if="currentUser?.Role === 'admin'" @click="editing = true">Edit</button>
          <button id="DeleteSkatepark" v-if="currentUser?.Role === 'admin'" @click="deleteSkatepark">Delete</button>
        </section>
        
        <section v-if="editing">
          <button @click="editing = false">Cancel edit</button>
          <SkateparkForm 
            :skatepark-id="selectedSkateparkId"
            :picked-coords="pickedCoord"
            @saved="skateparkSaved" />
        </section>
      </p>      
      ------------------------------------------------------------------------
      <p>
        Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
        documentation
      </p>
    </main>
  </template>
  