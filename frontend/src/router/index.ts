import { createRouter, createWebHistory } from "vue-router"

import SkateparksView from "../views/SkateparksView.vue"
import RegisterView from "../views/RegisterView.vue"
import UsersView from "../views/UsersView.vue"
import LoginView from "../views/LoginView.vue"
import ProfileView from "../views/ProfileView.vue"
import FavoritesView from "../views/FavoritesView.vue"
import { authenticationsServices, currentUser, authReady } from "../services/authenticationsServices"

const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: "/",
      redirect: "/skateparks",
    },
    {
      path: "/skateparks",
      name: "skateparks",
      component: SkateparksView,
    },
    {
      path: "/favorites",
      name: "favorites",
      component: FavoritesView,
      meta: { requiresAuth: true },
    },
    {
      path: "/users",
      name: "users",
      component: UsersView,
    },
    {
      path: "/register",
      name: "register",
      component: RegisterView,
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
    },
    {
      path: "/profile",
      name: "profile",
      component: ProfileView,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach(async (to) => {
  if (!authReady.value) {
    await authenticationsServices.fetchCurrentUser()
  }

  if (to.meta.requiresAuth && !currentUser.value) {
    return "/login"
  }
})

export default router