<script setup lang="ts">
import { ref, watch } from "vue"
import { authenticationsServices, currentUser } from "../services/authenticationsServices"
import { usersServices } from "../services/usersServices"

const editing = ref(false)
const saving = ref(false)
const error = ref("")

const form = ref({
  Display_name: "",
  Email: ""
})

watch(
  currentUser,
  (user) => {
    if (user) {
      form.value.Display_name = user.Display_name
      form.value.Email = user.Email
    }
  },
  { immediate: true }
)

async function saveProfile() {
  if (!currentUser.value) return
  saving.value = true
  error.value = ""

  try {
    await usersServices.update(currentUser.value.id, {
      Display_name: form.value.Display_name,
      Email: form.value.Email
    })
    currentUser.value.Display_name = form.value.Display_name
    currentUser.value.Email = form.value.Email
    editing.value = false
    } catch (err) {
      error.value = "Cannot update profile"
      console.error(err)
    } finally {
      saving.value = false
    }
}
</script>

<template>
  <main>
    <h1>My Profile</h1>
    <p v-if="error">{{ error }}</p>

    <section v-if="currentUser && !editing">
      <p><strong>Username:</strong> {{ currentUser.Display_name }}</p>
      <p><strong>Email:</strong> {{ currentUser.Email }}</p>
      <p><strong>Role:</strong> {{ currentUser.Role }}</p>

      <button @click="editing = true">Edit</button>
    </section>

    <section v-if="currentUser && editing">
      <button @click="editing = false">Cancel edit</button>

      <form @submit.prevent="saveProfile">
        <label for="Display_name">Username</label><br />
        <input id="Display_name" v-model="form.Display_name" required /><br /><br />

        <label for="Email">Email</label><br />
        <input id="Email" type="email" v-model="form.Email" required /><br /><br />

        <button type="submit" :disabled="saving">
          {{ saving ? "Saving..." : "Save Profile" }}
        </button>
      </form>
    </section>
  </main>
</template>
