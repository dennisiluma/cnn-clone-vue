

<script setup lang="ts">
import { ref } from "vue";
import { api } from "../../services/api";


const email = ref("");

const mode = ref<"subscribe" | "unsubscribe">("subscribe");

const loading = ref(false);

const message = ref<{ text: string; isError: boolean } | null>(null);


const handleSubmit = async (e: any) => {
  e.preventDefault();
  if (!email.value.trim()) return;

  loading.value = true;
  message.value = null;

  try {
    let res;
    if (mode.value === "subscribe") {
      // Calls POST /api/subscriptions/subscribe with JSON body { email }
      res = await api.subscribe(email.value);
    } else {
      // Calls POST /api/subscriptions/unsubscribe?email=... with query param
      res = await api.unsubscribe(email.value);
    }

    message.value = {
      text:
        res?.message ||
        (mode.value === "subscribe"
          ? "Success! You are now subscribed to CNN News Alerts."
          : "You have been successfully unsubscribed from newsletters."),
      isError: false,
    };
    email.value = "";
  } catch (err: any) {
    message.value = {
      text:
        err.message ||
        "Operation failed. Please check your network or email address.",
      isError: true,
    };
  } finally {
    loading.value = false;
  }
};


const changeMode = (next: typeof mode.value) => {
  mode.value = next;
  message.value = null;
};

</script>


<template>
  <div class="subPageContainer">
    <div class="subCard">
      <div class="subHeader">
        <h2>CNN Newsletter Center</h2>
        <p>
          {{
            mode === "subscribe"
              ? "Get breaking news, global insights, and top investigative stories delivered directly to your inbox."
              : "Sorry to see you go. Enter your email address below to unsubscribe from alerts."
          }}
        </p>
      </div>
      <div class="subTabs">
        <button
          type="button"
          :class="`subTabBtn ${mode === 'subscribe' ? 'activeTab' : ''}`"
          @click="changeMode('subscribe')"
        >
          Subscribe
        </button>
        <button
          type="button"
          :class="`subTabBtn ${mode === 'unsubscribe' ? 'activeTab' : ''}`"
          @click="changeMode('unsubscribe')"
        >
          Unsubscribe
        </button>
      </div>
      <template v-if="message">
        <div
          :class="`subAlert ${message.isError ? 'errorAlert' : 'successAlert'}`"
        >
          {{ message.text }}
        </div>
      </template>
      <form @submit="handleSubmit" class="subForm">
        <div class="subInputGroup">
          <label for="email">Email Address</label>
          <input
            id="email"
            type="email"
            v-model="email"
            placeholder="name@example.com"
            required
          />
        </div>
        <button type="submit" class="subSubmitBtn" :disabled="loading">
          <template v-if="loading">{{ "Processing..." }}</template>
          <template v-else>
            {{ mode === "subscribe" ? "Subscribe Now" : "Unsubscribe" }}
          </template>
        </button>
      </form>
      <div class="subFooterLink">
        <RouterLink to="/">← Back to Home</RouterLink>
      </div>
    </div>
  </div>
</template>


<style scoped src="./SubscriptionPage.css"></style>