<script setup lang="ts">
import UserStatus from "@/components/user/UserStatus.vue";
import { currentUser } from "./services/authenticationsServices";
</script>

<template>
  <div>
    <!-- päis -->
    <header>
      <nav class="navbar navbar-expand navbar-dark bg-dark px-3" data-bs-theme="dark">
        <a class="navbar-brand text-light">Skateparks</a>
        <!-- validate that user is logged in here, block off any routerlinks that unlogged in user shouldnt have access to -->
        <RouterLink id="RL_Skateparks" class="nav-link" to="/skateparks">Skateparks</RouterLink>
        <RouterLink v-if="currentUser" id="RL_Favorites" class="nav-link" to="/favorites">Favorites</RouterLink>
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