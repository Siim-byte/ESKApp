<script setup lang="ts">
import { ref, watch } from "vue"
import { useRouter } from "vue-router"
import { usersServices } from "../../services/usersServices"
import { userFavoritesServices } from "../../services/userFavoritesServices"
import { skateparksServices } from "../../services/skateparksServices"
import type { User } from "../../types/User"
import type { Skatepark } from "../../types/Skatepark"

interface FavoriteItem {
  favoriteId: string
  skatepark: Skatepark
}

const props = defineProps<{
  userId: string
}>()

const router = useRouter()

const user = ref<User | null>(null)
const loading = ref(false)
const error = ref("")

const favoriteItems = ref<FavoriteItem[]>([])
const favoritesLoading = ref(false)
const favoritesError = ref("")
const removingFavoriteId = ref<string | null>(null)

async function loadFavorites(targetUserId: string) {
  favoriteItems.value = []
  favoritesError.value = ""
  favoritesLoading.value = true

  try {
    const allFavorites = await userFavoritesServices.getAll()
    const userFavs = allFavorites.filter(
      (fav) => String(fav.userId) === String(targetUserId)
    )

    const items = await Promise.all(
      userFavs.map(async (fav) => {
        const skatepark = await skateparksServices.getById(String(fav.skateparkId))
        return {
          favoriteId: String(fav.id),
          skatepark,
        }
      })
    )

    favoriteItems.value = items
  } catch (err) {
    favoritesError.value = "Cannot load favorite skateparks."
    console.error(err)
  } finally {
    favoritesLoading.value = false
  }
}

async function removeFavorite(favoriteId: string) {
  if (removingFavoriteId.value) return

  removingFavoriteId.value = favoriteId
  favoritesError.value = ""

  try {
    await userFavoritesServices.delete(favoriteId)
    favoriteItems.value = favoriteItems.value.filter(
      (item) => item.favoriteId !== favoriteId
    )
  } catch (err) {
    favoritesError.value = "Cannot remove favorite skatepark."
    console.error(err)
  } finally {
    removingFavoriteId.value = null
  }
}

async function loadUser(id: string) {
  user.value = null
  loading.value = true
  error.value = ""

  try {
    user.value = await usersServices.getById(id)
    await loadFavorites(id)
  } catch (err) {
    error.value = "Can not load users details"
    console.error(err)
  } finally {
    loading.value = false
  }
}

function goToSkatepark(skateparkId: string | number) {
  router.push({
    path: "/skateparks",
    query: { skateparkId: String(skateparkId) },
  })
}

watch(
  () => props.userId,
  loadUser,
  { immediate: true }
)
</script>

<template>
  <section>
    <h2>This user</h2>

    <p v-if="loading">Loading user...</p>
    <p v-else-if="error">{{ error }}</p>
    <div v-else-if="user">
      <h3 id="userNameDetail">{{ user.display_name || (user as any).Display_name || (user as any).displayName }}</h3><br />
      <p>Id in app: {{ user.id }}</p><br />
      <p>Email: <span id="userEmailDetail">{{ user.Email || (user as any).Email || (user as any).email }}</span></p><br />
      <p>Role: {{ user.Role || (user as any).Role || (user as any).role }}</p><br />
      <p>Signup Date: {{ user.Created_at || (user as any).Created_at || (user as any).created_at || (user as any).createdAt }}</p><br />

      <div style="margin-top: 16px;">
        <h3>Favorite Skateparks</h3>

        <p v-if="favoritesLoading">Loading favorites...</p>
        <p v-else-if="favoritesError">{{ favoritesError }}</p>
        <p v-else-if="favoriteItems.length === 0">No favorite skateparks yet.</p>
        <ul v-else>
          <li
            v-for="item in favoriteItems"
            :key="item.favoriteId"
            style="margin-bottom: 8px; display: flex; align-items: center; gap: 10px;"
          >
            <span
              style="cursor: pointer;"
              @click="goToSkatepark(item.skatepark.id)"
            >
              <strong>{{ item.skatepark.name }}</strong>
              <span v-if="item.skatepark.city"> — {{ item.skatepark.city }}</span>
            </span>

            <button
              type="button"
              :disabled="removingFavoriteId === item.favoriteId"
              @click.stop="removeFavorite(item.favoriteId)"
            >
              {{ removingFavoriteId === item.favoriteId ? "Removing..." : "Remove" }}
            </button>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>