<script setup lang="ts">
import { ref, watch, onMounted } from "vue"
import { skateparksServices } from "../../services/skateparksServices"
import { userFavoritesServices } from "../../services/userFavoritesServices"
import { currentUser } from "../../services/authenticationsServices"
import type { SkateparkSummary } from "../../types/Skatepark"
import type { UserFavoriteSummary } from "../../types/UserFavorite"

const props = defineProps<{
    favoritesRefreshKey?: number
}>()

const skateparks = ref<SkateparkSummary[]>([])
const loading = ref(false)
const error = ref("")
const favoriteIds = ref<Set<string>>(new Set())

const emit = defineEmits<{
    select: [id: string]
}>()

async function loadFavorites() {
    if (!currentUser.value) {
        favoriteIds.value = new Set()
        return
    }

    try {
        const allFavorites = await userFavoritesServices.getAll()
        const ids = new Set<string>()
        for (const fav of allFavorites) {
            if (String(fav.userId) === String(currentUser.value.id)) {
                ids.add(String(fav.skateparkId))
            }
        }
        favoriteIds.value = ids
    } catch (err) {
        console.error(err)
    }
}

async function loadSkateparks() {
    loading.value = true
    error.value = ""

    try {
        skateparks.value = await skateparksServices.getAll()
        await loadFavorites()
    } catch (err) {
        error.value = "Cannot load skateparks, geegs"
        console.log(err)
    } finally {
        loading.value = false
    }
}

watch(
    () => [currentUser.value?.id, props.favoritesRefreshKey],
    () => {
        loadFavorites()
    }
)

onMounted(loadSkateparks)
</script>

<template>
    <section>
        <h2>Skateparks</h2>
        <button @click="loadSkateparks" class="btn btn-info">Refresh</button>
        <p v-if="loading">Loading skateparks...</p>
        <p v-else-if="error">{{ error }}</p>
        <p v-else-if="skateparks.length === 0">No skateparks have been found</p>
        <ul v-else>
            <li v-for="skatepark in skateparks" :key="skatepark.id">
                <button :id="skatepark.id" @click="emit('select', skatepark.id)" class="btn btn-info">
                    {{ skatepark.name }}
                </button>
                ({{ skatepark.id }})
                <span v-if="currentUser && favoriteIds.has(String(skatepark.id))"> ★ Favorite</span>
            </li>
        </ul>
    </section>
</template>