<script setup lang="ts">
import { ref } from "vue";
import { api } from "../../services/api";


const email = ref("");

const loading = ref(false);

const message = ref<{ text: string; isError: boolean } | null>(null);


const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!email.value.trim()) {
        message.value = { text: "Please enter your email address.", isError: true };
        return;
    }

    loading.value = true;
    message.value = null;

    try {
        await api.forgotPassword(email.value);

        message.value = {
            text: "If an account exists with this email, you will receive password reset instructions shortly.",
            isError: false,
        };
        email.value = "";
    } catch (err: any) {
        message.value = {
            text:
                err.message || "Failed to send reset instructions. Please try again.",
            isError: true,
        };
    } finally {
        loading.value = false;
    }
};
</script>


<template>
    <div class="forgotPageContainer">
        <div class="forgotCard">
            <div class="forgotHeader">
                <h2>Reset Password</h2>
                <p>
                    Enter your email address and we'll send you a link to reset your
                    password.
                </p>
            </div>
            <template v-if="message">
                <div :class="`forgotAlert ${message.isError ? 'errorAlert' : 'successAlert'}`">
                    {{ message.text }}
                </div>
            </template>
            <form @submit="handleSubmit" class="forgotForm">
                <div class="forgotInputGroup">
                    <label for="email">Email Address</label>
                    <input id="email" type="email" v-model="email" placeholder="name@example.com" required />
                </div>
                <button type="submit" class="forgotSubmitBtn" :disabled="loading">
                    {{ loading ? "Sending Instructions..." : "Send Reset Link" }}
                </button>
            </form>
            <div class="forgotFooterLink">
                <RouterLink to="/login">← Back to Log In</RouterLink>
            </div>
        </div>
    </div>
</template>



<style scoped src="./ForgotPasswordPage.css"></style>