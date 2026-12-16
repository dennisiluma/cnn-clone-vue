<script setup lang="ts">

import { useRouter } from "vue-router";
import { ref } from "vue";
import { api } from "../../services/api";



const router = useRouter();
const formData = ref({ emailOrUsername: "", password: "" });

const error = ref("");
const loading = ref(false);



const handleSubmit = async (e: any) => {
  e.preventDefault();
  error.value = "";
  loading.value = true;

  try {
    await api.login(formData.value);
    router.push("/");
  } catch (err: any) {
    error.value = err.message || "Invalid credentials. Please try again.";
    loading.value = false;
  }
};
</script>



<template>
  <div class="authContainer">
    <div class="authCard">
      <div class="authHeader">
        <h2>Log In</h2>
        <p>
          Access breaking news, subscriber features, and account management.
        </p>
      </div>
      <template v-if="error">
        <div class="authError">{{ error }}</div>
      </template>
      <form @submit="handleSubmit" class="authForm">
        <div class="formGroup">
          <label for="emailOrUsername">Email or Username</label>
          <input
            type="text"
            id="emailOrUsername"
            name="emailOrUsername"
            required
            v-model="formData.emailOrUsername"
            placeholder="enter email or username"
          />
        </div>
        <div class="formGroup">
          <label for="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            required
            v-model="formData.password"
            placeholder="••••••••"
          />
        </div>
        <div class="formActions">
          <RouterLink to="/forgot-password" class="forgotLink">
            Forgot password?
          </RouterLink>
        </div>
        <button type="submit" class="submitBtn" :disabled="loading">
          {{ loading ? "Logging in..." : "Log In" }}
        </button>
      </form>
      <div class="authFooter">
        Don't have an account?
        <RouterLink to="/register">Sign Up</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped src="./LoginPage.css"></style>
