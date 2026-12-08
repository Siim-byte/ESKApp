<script setup lang="ts">

import {ref, watch} from "vue"
import {usersServices} from "../../services/usersServices"
import type {User} from "../../types/User"

const props = defineProps<{
    userId: string
}>()

const user = ref<User | null>(null)
const loading = ref(false)
const error = ref("")

async function loadUser(id: string) {
    user.value = null
    loading.value= true
    error.value=""

    try {
        user.value = await usersServices.getById(id)
    } catch (err) {
        error.value = "Can not load users details"
        console.error(err)
    } finally {
        loading.value = false
    }
}
watch(
    () => props.userId, loadUser, {immediate:true}
)

</script>

<template>
    <section>
        <h2>This user</h2>

        <p v-if="loading">Loading user...</p>
        <p v-else-if="error">{{ error }}</p>
        <div v-else-if="user">
            <h3 id="userNameDetail">{{ user.display_name || (user as any).Display_name || (user as any).displayName }}</h3><br/>
            <p>Id in app: {{ user.id }}</p><br/>
            <p>Email: <span id="userEmailDetail">{{ user.Email || (user as any).Email || (user as any).email }}</span></p><br/>
            <p>Role: {{ user.Role || (user as any).Role || (user as any).role }}</p><br/>
            <p>Signup Date: {{ user.Created_at || (user as any).Created_at || (user as any).created_at || (user as any).createdAt }}</p><br/>
        </div>

    </section>
</template>