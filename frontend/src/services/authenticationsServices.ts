import {ref} from "vue";
import type { UserSummary } from "@/types/User";

const API_URL = import.meta.env.VITE_BACKEND_URL;

export const currentUser = ref<UserSummary|null>(null)
export const authReady = ref(false)

export const authenticationsServices = {
    async login(Email: string, Password_hash: string) {
        const response = await fetch(API_URL + "/authentication", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({Email, Password_hash})
        })
        console.log("Login response:", response);        
        if(!response.ok) {
            throw new Error(`Request has failed, status is: ${response.status}`)
        }
        const data = await response.json()
        if (data.user) {
            currentUser.value = {
                id: String(data.user.id ?? ""),
                Display_name: data.user.Display_name ?? data.user.display_name ?? "",
                Email: data.user.Email ?? data.user.email ?? "",
                Role: data.user.Role ?? data.user.role ?? "user",
            }
        }
        authReady.value = true
    },

    async fetchCurrentUser() {
        const response = await fetch(API_URL + "/authentication", {
            method: "GET",
            credentials: "include"
        })
        if (!response.ok) {
            currentUser.value = null
            authReady.value = true
            return
        }
        const data = await response.json()
        currentUser.value = {
            id: String(data.id ?? ""),
            Display_name: data.Display_name ?? data.display_name ?? "",
            Email: data.Email ?? data.email ?? "",
            Role: data.Role ?? data.role ?? "user",
        }
        authReady.value = true
    },

    async logout() {
        await fetch(API_URL + "/authentication", {
            method: "DELETE",
            credentials: "include"
        })
        currentUser.value = null
    }
}