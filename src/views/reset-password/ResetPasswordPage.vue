<script setup lang="ts">
import { useRouter, useRoute } from "vue-router";
import { ref, computed } from "vue";
import { api } from "../../services/api";


const router = useRouter();

const route = useRoute();
const resetCode = computed(() => String(route.query.code ?? ""));

const password = ref("");

const confirmPassword = ref("");

const showPassword = ref(false);

const showConfirmPassword = ref(false);

const loading = ref(false);

const message = ref<{ text: string; isError: boolean } | null>(null);


const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!resetCode.value) {
        message.value = { text: "Invalid or missing reset code.", isError: true };
        return;
    }

    if (password.value !== confirmPassword.value) {
        message.value = { text: "Passwords do not match.", isError: true };
        return;
    }

    if (password.value.length < 4) {
        message.value = {
            text: "Password must be at least 4 characters long.",
            isError: true,
        };
        return;
    }

    loading.value = true;
    message.value = null;

    try {
        await api.resetPassword({
            code: resetCode.value,
            newPassword: password.value,
        });

        message.value = {
            text: "Password successfully reset! Redirecting to login...",
            isError: false,
        };

        setTimeout(() => {
            router.push("/login");
        }, 2500);
    } catch (err: any) {
        message.value = {
            text:
                err.message || "Failed to reset password. The link may have expired.",
            isError: true,
        };
    } finally {
        loading.value = false;
    }
};
</script>



<template>
  <div class="resetPageContainer">
    <div class="resetCard">
      <div class="resetHeader">
        <h2>Set New Password</h2>
        <p>Please enter your new secure password below.</p>
      </div>
      <template v-if="!resetCode">
        <div :class="`resetAlert errorAlert`">
          Missing reset token. Please request a new password reset link.
        </div>
      </template>
      <template v-if="message">
        <div
          :class="`resetAlert ${message.isError ? 'errorAlert' : 'successAlert'}`"
        >
          {{ message.text }}
        </div>
      </template>
      <form @submit="handleSubmit" class="resetForm">
        <div class="resetInputGroup">
          <label for="password">New Password</label>
          <div class="passwordInputWrapper">
            <input
              id="password"
              :type="showPassword ? 'text' : 'password'"
              v-model="password"
              placeholder="At least 4 characters"
              required
            />
            <button
              type="button"
              class="eyeToggleBtn"
              @click="() => (showPassword = !showPassword)"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
            >
              {{ showPassword ? "👁️" : "👁️‍🗨️" }}
            </button>
          </div>
        </div>
        <div class="resetInputGroup">
          <label for="confirmPassword">Confirm New Password</label>
          <div class="passwordInputWrapper">
            <input
              id="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              v-model="confirmPassword"
              placeholder="Re-enter new password"
              required
            />
            <button
              type="button"
              class="eyeToggleBtn"
              @click="() => (showConfirmPassword = !showConfirmPassword)"
              :aria-label="
                showConfirmPassword ? 'Hide password' : 'Show password'
              "
            >
              {{ showConfirmPassword ? "👁️" : "👁️‍🗨️" }}
            </button>
          </div>
        </div>
        <button
          type="submit"
          class="resetSubmitBtn"
          :disabled="loading || !resetCode"
        >
          {{ loading ? "Updating Password..." : "Reset Password" }}
        </button>
      </form>
      <div class="resetFooterLink">
        <RouterLink to="/login">← Back to Log In</RouterLink>
      </div>
    </div>
  </div>
</template>





<style scoped src="./ResetPasswordPage.css"></style>