<script setup lang="ts">
import {ref, watch} from "vue"
import { skateparksServices } from "../../services/skateparksServices";
import type { Skatepark } from "../../types/Skatepark";

const props = defineProps<{
    skateparkId: string
}>()

const skatepark = ref<Skatepark | null>(null)
const error = ref("")
const loading = ref(false)

async function loadSkatepark(id:string) {
    skatepark.value = null
    loading.value = true
    error.value = ""

    try {
        skatepark.value = await skateparksServices.getById(id)
    }catch (err) {
        error.value = "Cannot get skatepark."
        console.error(err);
    } finally {
        loading.value = false
    }
}
watch( () => props.skateparkId, loadSkatepark, {immediate: true})
</script>

<template>
    <section style="background-color: lightgray; padding: 2px; padding-left: 12px; margin: 5px; border-radius: 5px;">
        <h2>Skatepark Details</h2>

        <p v-if="loading">Loading skatepark info</p>
        <p v-else-if="error">{{ error }}</p>
        <div v-else-if="skatepark">
            <h3 id="skateparkNameDetail">{{ skatepark.name }}</h3>
            <p id="skateparkDescriptionDetail">{{ skatepark.description }}</p>
            <p id="skateparkCityDetail">{{ skatepark.city }}</p>
            <p id="skateparkAddressDetail">{{ skatepark.address }}</p>
            <p id="skateparkLatitudeDetail">{{ skatepark.latitude }}</p>
            <p id="skateparkLongitudeDetail">{{ skatepark.longitude }}</p>
        </div>
    </section>
</template>