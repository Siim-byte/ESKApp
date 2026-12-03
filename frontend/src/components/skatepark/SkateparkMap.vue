<script setup lang="ts">
import { ref, computed, onMounted } from "vue"
import { LMap, LTileLayer, LMarker, LPopup } from "@vue-leaflet/vue-leaflet"
import "leaflet/dist/leaflet.css"
import { skateparksServices } from "../../services/skateparksServices"
import type { SkateparkSummary } from "../../types/Skatepark"

const props = defineProps<{
  pickedLocation?: { lat: string, lon: string } | null
}>()

const emit = defineEmits<{
  select: [id: string]
  pickLoaction: [coords: {lat: string, lon: string }]
}>()

const skateparks = ref<SkateparkSummary[]>([])
const loading = ref(false)
const error = ref("")

const zoom = ref(7)
const center = ref<[number, number]>([58.88, 25.55])

const validSkateparks = computed(() => {
  return skateparks.value.filter((park) => {
    const lat = Number(park.latitude)
    const lng = Number(park.longitude)
    return !isNaN(lat) && !isNaN(lng) && park.latitude !== "" && park.longitude !== ""
  })
})

function onMapClick(event: any) {
  if (!event?.latlon) return
  emit("pickLoaction", {
    lat: event.latlon.lat.toFixed(6),
    lon: event.latlon.lon.toFixed(6),
  })
}
async function loadSkateparks() {
  loading.value = true
  error.value = ""

  try {
    skateparks.value = await skateparksServices.getAll()
  } catch (err) {
    error.value = "Cannot load skateparks for map"
    if (err instanceof Error) {
      console.error(err.message)
    } else {
      console.error("An unknown error occured:", err)
    }
  } finally {
    loading.value = false
  }
}

onMounted(loadSkateparks)
</script>

<template>
  <section>
    <p v-if="error" class="error">{{ error }}</p>
    <p v-if="loading">Loading map...</p>

    <div v-else style="height: 600px; width: 800px; margin: 20px 0;">
      <l-map v-model:zoom="zoom" :center="center" :use-global-leaflet="false">
        <l-tile-layer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          layer-type="base"
          name="OpenStreetMap"
          attribution="&copy; OpenStreetMap contributors"
        />

        <l-marker
          v-for="park in validSkateparks"
          :key="park.id"
          :lat-lng="[Number(park.latitude), Number(park.longitude)]"
          @click="emit('select', park.id)"
        >
          <l-popup>
            <strong>{{ park.name }}</strong><br />
            {{ park.city }}, {{ park.address }}
          </l-popup>
        </l-marker>
        <l-marker
        v-if="pickedLocation && pickedLocation.lat && pickedLocation.lon"
        :lat-lng="[Number(pickedLocation.lat), Number(pickedLocation.lon)]">
        <l-popup>Selected location ({{ pickedLocation.lat }}, {{ pickedLocation.lon }})</l-popup>
      </l-marker>
      </l-map>
    </div>
  </section>
</template>
