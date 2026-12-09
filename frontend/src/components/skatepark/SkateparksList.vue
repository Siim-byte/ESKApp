<script setup lang="ts">
import { ref, watch, onMounted } from "vue"
import { skateparksServices } from "../../services/skateparksServices"
import { userFavoritesServices } from "../../services/userFavoritesServices"
import { currentUser } from "../../services/authenticationsServices"
import type { SkateparkSummary } from "../../types/Skatepark"
import type { UserFavoriteSummary } from "../../types/UserFavorite"

const skateparks = ref<SkateparkSummary[]>([])
const loading = ref(false)
const error = ref("")

const userFavorites = ref<UserFavoriteSummary[]>([])
const togglingId = ref<string | null>(null)
const favoriteError = ref("")

const emit = defineEmits<{
    select: [id: string]
}>()

async function loadFavorites() {
    if (!currentUser.value) {
        userFavorites.value = []
        return
    }

    try {
        const allFavorites = await userFavoritesServices.getAll()
        userFavorites.value = allFavorites.filter(
            (fav) => String(fav.userId) === String(currentUser.value!.id)
        )
    } catch (err) {
        console.error("Failed to load favorites:", err)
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

function getFavoriteRecord(skateparkId: string): UserFavoriteSummary | undefined {
    return userFavorites.value.find(
        (fav) => String(fav.skateparkId) === String(skateparkId)
    )
}

async function toggleFavorite(skateparkId: string) {
    if (!currentUser.value || togglingId.value) return

    togglingId.value = skateparkId
    favoriteError.value = ""

    try {
        const existing = getFavoriteRecord(skateparkId)

        if (existing) {
            await userFavoritesServices.delete(String(existing.id))
            userFavorites.value = userFavorites.value.filter(
                (fav) => String(fav.id) !== String(existing.id)
            )
        } else {
            await userFavoritesServices.create({
                userId: String(currentUser.value.id),
                skateparkId: String(skateparkId),
            })
            await loadFavorites()
        }
    } catch (err) {
        favoriteError.value = "Cannot update favorite status."
        console.error("toggleFavorite failed:", err)
    } finally {
        togglingId.value = null
    }
}

watch(
    () => currentUser.value?.id,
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
        <p v-if="favoriteError">{{ favoriteError }}</p>
        <p v-if="loading">Loading skateparks...</p>
        <p v-else-if="error">{{ error }}</p>
        <p v-else-if="skateparks.length === 0">No skateparks have been found</p>
        <ul v-else>
            <li v-for="skatepark in skateparks" :key="skatepark.id">
                <button :id="skatepark.id" @click="emit('select', skatepark.id)" class="btn btn-info">
                    {{ skatepark.name }}
                </button>
                ({{ skatepark.id }})
                <span v-if="currentUser && getFavoriteRecord(skatepark.id)"> ★ Favorite</span>
                <button
                    v-if="currentUser"
                    type="button"
                    :disabled="togglingId === skatepark.id"
                    @click="toggleFavorite(skatepark.id)"
                >
                    {{
                        togglingId === skatepark.id
                            ? "Saving..."
                            : getFavoriteRecord(skatepark.id)
                                ? "Remove favorite"
                                : "Add favorite"
                    }}
                </button>
            </li>
        </ul>
    </section>
</template>