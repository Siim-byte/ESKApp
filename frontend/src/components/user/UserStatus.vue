<script setup lang="ts">
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { authenticationsServices, currentUser } from "@/services/authenticationsServices";

const router = useRouter();

onMounted(() => {
  authenticationsServices.fetchCurrentUser();
});

async function handleLogout() {
  await authenticationsServices.logout();
  router.push("/login");
}
</script>

<template>
  <div class="navbar-nav ms-auto d-flex align-items-center gap-3" style="margin-left: auto; display: flex; align-items: center; gap: 1rem;">
    <template v-if="!currentUser">
      <RouterLink id="RL_SignUp" class="nav-link" to="/register">Sign up</RouterLink>
      <RouterLink id="RL_SignIn" class="nav-link" to="/login">Log In</RouterLink>
    </template>

    <template v-else>
      <RouterLink id="RL_Profile" class="nav-link" to="/profile" style="border: 1px solid white; color: white; padding: 5px 10px; border-radius: 5px;">
        Profile
      </RouterLink>
      <span class="navbar-text text-light" style="margin-right: 1rem;">
        {{ currentUser.Display_name }} ({{ currentUser.Role }})
      </span>
      <button class="btn btn-outline-light btn-sm" @click="handleLogout">Log out</button>
    </template>
  </div>
</template>
