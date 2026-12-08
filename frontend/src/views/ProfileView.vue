<script setup lang="ts">
import { ref, watch } from "vue"
import { useRouter } from "vue-router"
import { authenticationsServices, currentUser } from "../services/authenticationsServices"
import { usersServices } from "../services/usersServices"

const router = useRouter()

const editing = ref(false)
const saving = ref(false)
const deleting = ref(false)
const showDelete = ref(false)
const error = ref("")

const form = ref({
  Display_name: "",
  Email: ""
})

watch(
  currentUser,
  (user) => {
    if (user) {
      form.value.Display_name = (user as any).Display_name || user.display_name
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
      display_name: form.value.Display_name,
      Email: form.value.Email
    });
    (currentUser.value as any).Display_name = form.value.Display_name;
    currentUser.value.display_name = form.value.Display_name;
    currentUser.value.Email = form.value.Email;
    editing.value = false;
    } catch (err) {
      error.value = "Cannot update profile"
      console.error(err)
    } finally {
      saving.value = false
    }
}
async function deleteProfile() {
  if (!currentUser.value) return
  if (!confirm(`Are you sure you want to delete your account: ${currentUser.value.display_name}?`)) return
  deleting.value = true
  error.value = ""

  try {
    await usersServices.delete(currentUser.value.id)
    await authenticationsServices.logout()
    router.push("/login")
  } catch (err) {
    error.value = "Cannot delete profile"
    console.error(err)
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <main>
    <h1>My Profile</h1>
    <p v-if="error">{{ error }}</p>

    <section v-if="currentUser && !editing">
      <p><strong>Username:</strong> <span id="profileNameDetail">{{ (currentUser as any).Display_name || currentUser.display_name }}</span></p>
      <p><strong>Email:</strong> <span id="profileEmailDetail">{{ currentUser.Email }}</span></p>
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
    <section
      v-if="currentUser">
      <h3>Delete Account</h3>
      <p>Once you delete your account your profile data will be gone</p>
      <button :disabled="deleting" @click="deleteProfile">{{ deleting ? "Deleting..." : "Delete Account" }}</button>
    </section>
  </main>
</template>
