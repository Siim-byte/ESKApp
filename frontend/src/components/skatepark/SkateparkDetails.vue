<script setup lang="ts">
import { ref, watch } from "vue"
import { skateparksServices } from "../../services/skateparksServices"
import { userFavoritesServices } from "../../services/userFavoritesServices"
import { currentUser } from "../../services/authenticationsServices"
import type { Skatepark } from "../../types/Skatepark"

const props = defineProps<{
  skateparkId: string
}>()

const skatepark = ref<Skatepark | null>(null)
const error = ref("")
const loading = ref(false)

const isFavorite = ref(false)
const favoriteLoading = ref(false)
const favoriteMessage = ref("")

async function checkIfFavorite(id: string) {
  favoriteMessage.value = ""
  if (!currentUser.value) {
    isFavorite.value = false
    return
  }

  try {
    const favorites = await userFavoritesServices.getAll()
    isFavorite.value = favorites.some(
      (fav) =>
        String(fav.userId) === String(currentUser.value?.id) &&
        String(fav.skateparkId) === String(id)
    )
  } catch (err) {
    console.error("Failed to check favorites:", err)
  }
}

async function addToFavorites() {
  if (!skatepark.value || !currentUser.value || favoriteLoading.value || isFavorite.value) return

  favoriteLoading.value = true
  favoriteMessage.value = ""

  try {
    await userFavoritesServices.create({
      userId: String(currentUser.value.id),
      skateparkId: String(skatepark.value.id),
    })
    isFavorite.value = true
    favoriteMessage.value = "Added to favorites."
  } catch (err) {
    console.error("Failed to add favorite:", err)
    favoriteMessage.value =
      err instanceof Error
        ? `Could not add to favorites: ${err.message}`
        : "Could not add to favorites."
  } finally {
    favoriteLoading.value = false
  }
}

async function loadSkatepark(id: string) {
  skatepark.value = null
  loading.value = true
  error.value = ""
  isFavorite.value = false
  favoriteMessage.value = ""

  try {
    skatepark.value = await skateparksServices.getById(id)
    await checkIfFavorite(id)
  } catch (err) {
    error.value = "Cannot get skatepark."
    console.error(err)
  } finally {
    loading.value = false
  }
}

watch(() => props.skateparkId, loadSkatepark, { immediate: true })
watch(
  () => currentUser.value?.id,
  () => {
    if (props.skateparkId) {
      checkIfFavorite(props.skateparkId)
    }
  }
)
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

      <div v-if="currentUser" style="margin: 10px 0;">
        <button
          id="addFavoriteBtn"
          type="button"
          :disabled="favoriteLoading || isFavorite"
          @click="addToFavorites"
        >
          <span v-if="favoriteLoading">Saving...</span>
          <span v-else-if="isFavorite">In Favorites</span>
          <span v-else>Add to Favorites</span>
        </button>
        <p v-if="favoriteMessage" style="margin-top: 6px;">{{ favoriteMessage }}</p>
      </div>
    </div>
  </section>
</template>