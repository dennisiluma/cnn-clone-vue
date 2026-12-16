<script setup lang="ts">

import { useRouter } from "vue-router";
import { ref } from "vue";
import { api } from "../../services/api";



const router = useRouter();
const formData = ref({ username: "", email: "", password: "" });

const error = ref("");
const success = ref("");
const loading = ref(false);



const handleSubmit = async (e: any) => {
    e.preventDefault();
    error.value = "";
    success.value = "";
    loading.value = true;

    try {
        await api.register(formData.value);
        success.value = "Account created successfully! Redirecting to login...";
        setTimeout(() => {
            router.push("/login");
        }, 3000);
    } catch (err: any) {
        error.value =
            err.message ||
            "Registration failed. Username or email may already exist.";
    } finally {
        loading.value = false;
    }
};
</script>



<template>
  <div class="authContainer">
    <div class="authCard">
      <div class="authHeader">
        <h2>Create Your Account</h2>
        <p>Join CNN for personalized news feeds and interactive features.</p>
      </div>
      <template v-if="error">
        <div class="authError">{{ error }}</div>
      </template>
      <template v-if="success">
        <div class="authSuccess">{{ success }}</div>
      </template>
      <form @submit="handleSubmit" class="authForm">
        <div class="formGroup">
          <label for="username">Username</label>
          <input
            type="text"
            id="username"
            name="username"
            required
            v-model="formData.username"
            placeholder="john_doe"
          />
        </div>
        <div class="formGroup">
          <label for="email">Email Address</label>
          <input
            type="email"
            id="email"
            name="email"
            required
            v-model="formData.email"
            placeholder="john@example.com"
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
        <button type="submit" class="submitBtn" :disabled="loading">
          {{ loading ? "Registering..." : "Register Account" }}
        </button>
      </form>
      <div class="authFooter">
        Already have an account?
        <RouterLink to="/login">Log In</RouterLink>
      </div>
    </div>
  </div>
</template>


<style scoped src="./RegisterPage.css"></style>