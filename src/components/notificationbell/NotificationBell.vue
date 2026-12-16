<script setup lang="ts">
import { useRouter } from "vue-router";
import { ref, onMounted, onUnmounted } from "vue";
import { api } from "../../services/api";



const unreadCount = ref(0);

const router = useRouter();

onMounted(() => {
  const fetchCount = async () => {
    if (api.isAuthenticated()) {
      try {
        const count = await api.getUnreadNotificationCount();
        unreadCount.value = count;
      } catch (err) {
        console.error("Failed to fetch unread notification count:", err);
      }
    } else {
      unreadCount.value = 0;
    }
  };

  fetchCount();

  window.addEventListener("auth-change", fetchCount);
  window.addEventListener("notifications-updated", fetchCount);
  onUnmounted(() => {
    window.removeEventListener("auth-change", fetchCount);
    window.removeEventListener("notifications-updated", fetchCount);
  });
});

</script>




<template>
  <button
    @click="() => router.push('/notifications')"
    class="notificationBellBtn"
    aria-label="Notifications"
  >
    <svg
      class="notificationIcon"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="2"
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    </svg>
    <template v-if="unreadCount > 0">
      <span class="notificationBadge">
        {{ unreadCount > 99 ? "99+" : unreadCount }}
      </span>
    </template>
  </button>
</template>


<style scoped src="./NotificationBell.css">
</style>