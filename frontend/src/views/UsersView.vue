<script setup lang="ts">

import { ref} from "vue"
import Userslist from "../components/user/UsersList.vue"
import UserDetails from "../components/user/UserDetails.vue"
import { usersServices } from "../services/usersServices"
import { currentUser } from "../services/authenticationsServices"

const selectedUserId = ref<string | null>(null)
const listVersion = ref(0)
const detailsVersion = ref(0)
const error = ref("")

function selectUser(id: string) {
    selectedUserId.value = id
    error.value = ""
}

async function deleteUser() {
    if (!selectedUserId.value) return
    if (!confirm("Are you sure you want to delete this user?")) return

    error.value = ""

    try {
        await usersServices.delete(selectedUserId.value)
        selectedUserId.value = null
        listVersion.value++
    } catch (err) {
        error.value = "Cannot delete this user"
        console.error(err)
    }
}

</script>

<template>
    <div>
        <h1>See all users</h1>
        <Userslist :key="listVersion" @select="selectUser" />

        <div v-if="selectedUserId">
            <p v-if="error">{{ error }}</p>
            <UserDetails :key="`${selectedUserId}-${detailsVersion}`" :user-id="selectedUserId" />
            <button @click="deleteUser">Delete this user</button>
        </div>
    </div>
</template>