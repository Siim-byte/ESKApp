<script setup lang="ts">
import { ref, watch } from "vue"
import { useRouter } from "vue-router"
import { currentUser } from "../services/authenticationsServices"
import { userFavoritesServices } from "../services/userFavoritesServices"
import { skateparksServices } from "../services/skateparksServices"
import type { Skatepark } from "../types/Skatepark"

interface FavoriteItem {
  favoriteId: string
  skatepark: Skatepark
}

const router = useRouter()

const favoriteItems = ref<FavoriteItem[]>([])
const loading = ref(false)
const error = ref("")
const removingId = ref<string | null>(null)

async function loadFavorites() {
  favoriteItems.value = []
  error.value = ""

  if (!currentUser.value) return

  loading.value = true
  try {
    const allFavorites = await userFavoritesServices.getAll()
    const userFavs = allFavorites.filter(
      (fav) => String(fav.userId) === String(currentUser.value!.id)
    )

    favoriteItems.value = await Promise.all(
      userFavs.map(async (fav) => {
        const skatepark = await skateparksServices.getById(String(fav.skateparkId))
        return {
          favoriteId: String(fav.id),
          skatepark,
        }
      })
    )
  } catch (err) {
    error.value = "Cannot load favorite skateparks."
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function removeFavorite(favoriteId: string) {
  if (removingId.value) return

  removingId.value = favoriteId
  error.value = ""

  try {
    await userFavoritesServices.delete(favoriteId)
    favoriteItems.value = favoriteItems.value.filter(
      (item) => item.favoriteId !== favoriteId
    )
  } catch (err) {
    error.value = "Cannot remove favorite skatepark."
    console.error(err)
  } finally {
    removingId.value = null
  }
}

function goToSkatepark(skateparkId: string | number) {
  router.push({
    path: "/skateparks",
    query: { skateparkId: String(skateparkId) },
  })
}

watch(
  () => currentUser.value?.id,
  () => {
    loadFavorites()
  },
  { immediate: true }
)
</script>

<template>
  <section style="padding: 16px;">
    <h2>My Favorites</h2>

    <p v-if="!currentUser">Please log in to view your favorite skateparks.</p>
    <p v-else-if="loading">Loading favorites...</p>
    <p v-else-if="error">{{ error }}</p>
    <p v-else-if="favoriteItems.length === 0">No favorite skateparks yet.</p>
    <ul v-else>
      <li
        v-for="item in favoriteItems"
        :key="item.favoriteId"
        style="margin-bottom: 8px; display: flex; align-items: center; gap: 10px;"
      >
        <button
          type="button"
          class="btn btn-link p-0"
          @click="goToSkatepark(item.skatepark.id)"
        >
          {{ item.skatepark.name }}
        </button>

        <button
          type="button"
          class="btn btn-sm btn-danger"
          :disabled="removingId === item.favoriteId"
          @click="removeFavorite(item.favoriteId)"
        >
          {{ removingId === item.favoriteId ? "Removing..." : "Remove" }}
        </button>
      </li>
    </ul>
  </section>
</template>