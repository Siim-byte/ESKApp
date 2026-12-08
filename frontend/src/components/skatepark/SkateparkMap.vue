<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue"
import { LMap, LTileLayer, LMarker, LPopup, LCircleMarker } from "@vue-leaflet/vue-leaflet"
import "leaflet/dist/leaflet.css"
import { skateparksServices } from "../../services/skateparksServices"
import type { SkateparkSummary } from "../../types/Skatepark"

const props = defineProps<{
  pickedLocation?: { lat: string, lon: string } | null
}>()

const emit = defineEmits<{
  select: [id: string]
  pickLocation: [coords: { lat: string; lon: string }]
}>()

const mapRef = ref<any>(null)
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

watch(
  () => mapRef.value?.leafletObject,
  (leafletMap) => {
    if (!leafletMap) return
    leafletMap.off("click")
    leafletMap.on("click", (event: any) => {
      if (!event?.latlng) return
      emit("pickLocation", {
        lat: event.latlng.lat.toFixed(6),
        lon: event.latlng.lng.toFixed(6),
      })
    })
  }
)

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

   <div v-else style="height: 100%; width: 100%;border: 1px solid gray ; border-radius: 5px; padding: 5px;" >
      <l-map ref="mapRef" v-model:zoom="zoom" :center="center" :use-global-leaflet="false">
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

        <l-circle-marker
          v-if="pickedLocation && pickedLocation.lat && pickedLocation.lon"
          :lat-lng="[Number(pickedLocation.lat), Number(pickedLocation.lon)]"
          :radius="10"
          color="blue"
        >
          <l-popup>Selected location ({{ pickedLocation.lat }}, {{ pickedLocation.lon }})</l-popup>
        </l-circle-marker>
      </l-map>
    </div>
  </section>
</template>
