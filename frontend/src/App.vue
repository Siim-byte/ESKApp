<script setup lang="ts">
import UserStatus from "@/components/user/UserStatus.vue";
import { currentUser } from "./services/authenticationsServices";
</script>

<template>
  <div>
    <header>
      <nav class="navbar navbar-expand navbar-dark bg-dark px-3" data-bs-theme="dark">
        <a class="navbar-brand text-light">Skateparks</a>
        <RouterLink id="RL_Skateparks" class="nav-link" to="/skateparks">Skateparks</RouterLink>
        <RouterLink v-if="currentUser" id="RL_Profile" class="nav-link" to="/profile">Profile</RouterLink>
        <RouterLink v-if="currentUser?.Role === 'admin'" id="RL_Users" class="nav-link" to="/users">Users</RouterLink>
        <UserStatus />
      </nav>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>

<style scoped></style>