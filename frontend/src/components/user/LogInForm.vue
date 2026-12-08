<script setup lang="ts">
import router from "@/router"
import { authenticationsServices } from "@/services/authenticationsServices"
import { ref } from "vue"
import { useRoute } from "vue-router"

const error = ref("")
const email = ref("")
const password = ref("")
const saving = ref(false)
const route = useRoute()

const handleLogin = async () => {
    try {
        await authenticationsServices.login(email.value, password.value)
        const redirectPath = (route.query.redirect as string) || "/skateparks"
        router.push(redirectPath)
    } catch (err) {
        if (err instanceof Error) {
            error.value = "Invalid email or password"
            console.error(err.message);
        } else {
            console.error('An unknown error occurred:', err);
        }
    }finally {
        saving.value = false
    }
}

</script>

<template>
    <section style="background-color: lightgray; padding: 25px; margin: 5%; border-radius: 5px; text-align: center; margin-left: 40%; margin-right: 40%; border: 1px solid gray;">
        <h2 font-style="italic">Log in</h2>
        <form @submit.prevent="handleLogin">
            <label for="UserName">User Name <span color="red">*</span></label><br/>
            <input id="UserName" v-model="email" required/><br/><br/>

            <label for="Password">Password <span color="red">*</span></label><br/>
            <input type="password" id="Password" v-model="password" required/><br/><br/>

            <span color="red">Fields with an * (asterix) must be filled</span><br/><br/>

            <p v-if="error">{{ error }}</p><br/><br/>

            <button type="submit" :disabled="saving">{{ saving ? "Logging in, please hold" : "Log in" }}</button><br/><br/>
        </form><br/><br/>
    </section>
</template>