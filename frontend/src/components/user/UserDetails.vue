<script setup lang="ts">
import { ref, watch } from "vue"
import { useRouter } from "vue-router"
import { usersServices } from "../../services/usersServices"
import { userFavoritesServices } from "../../services/userFavoritesServices"
import { skateparksServices } from "../../services/skateparksServices"
import type { User } from "../../types/User"
import type { Skatepark } from "../../types/Skatepark"

const props = defineProps<{
  userId: string
}>()

const router = useRouter()

const user = ref<User | null>(null)
const loading = ref(false)
const error = ref("")

const favoriteSkateparks = ref<Skatepark[]>([])
const favoritesLoading = ref(false)
const favoritesError = ref("")

async function loadFavorites(targetUserId: string) {
  favoriteSkateparks.value = []
  favoritesError.value = ""
  favoritesLoading.value = true

  try {
    const allFavorites = await userFavoritesServices.getAll()
    const userFavs = allFavorites.filter(
      (fav) => String(fav.userId) === String(targetUserId)
    )

    const parks = await Promise.all(
      userFavs.map((fav) => skateparksServices.getById(String(fav.skateparkId)))
    )

    favoriteSkateparks.value = parks
  } catch (err) {
    favoritesError.value = "Cannot load favorite skateparks."
    console.error(err)
  } finally {
    favoritesLoading.value = false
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
        <p v-else-if="favoriteSkateparks.length === 0">No favorite skateparks yet.</p>
        <ul v-else>
          <li
            v-for="park in favoriteSkateparks"
            :key="park.id"
            style="margin-bottom: 6px; cursor: pointer;"
            @click="goToSkatepark(park.id)"
          >
            <strong>{{ park.name }}</strong>
            <span v-if="park.city"> — {{ park.city }}</span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>