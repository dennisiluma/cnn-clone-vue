<script setup lang="ts">
import { useRouter } from "vue-router";
import { ref, onMounted, onUnmounted } from "vue";
import { api } from "../../services/api";


const notifications = ref<any[]>([]);

const isLoading = ref(true);

const error = ref<string | null>(null);

const router = useRouter();



onMounted(() => {
    const loadNotifications = async () => {
        try {
            const res = await api.getNotifications();
            const data = Array.isArray(res) ? res : res.data || [];
            notifications.value = data;
        } catch (err: any) {
            error.value = err.message || "Failed to load notifications.";
        } finally {
            isLoading.value = false;
        }
    };

    loadNotifications();

    const handleAuthChange = () => {
        loadNotifications();
    };

    window.addEventListener("auth-change", handleAuthChange);
    onUnmounted(() =>
        window.removeEventListener("auth-change", handleAuthChange),
    );
});


const handleNotificationClick = async (item: any) => {
    // 1. Instantly update local state so the UI turns white immediately
    if (!item.read) {
        notifications.value = notifications.value.map((n) =>
            n.id === item.id ? { ...n, read: true } : n,
        );

        // 2. Call backend to persist the read status
        try {
            await api.markNotificationAsRead(item.id);
            window.dispatchEvent(new Event("notifications-updated"));
        } catch (err) {
            console.error("Failed to sync read status with backend:", err);
        }
    }

    // 3. Check if targetUrl exists. If missing, do nothing.
    const targetUrl = item.targetUrl;
    if (!targetUrl || typeof targetUrl !== "string" || !targetUrl.trim()) {
        return;
    }

    // 4. Extract slug and navigate to article detail page
    if (targetUrl.includes("/articles/")) {
        const slug = targetUrl.split("/articles/").pop();
        if (slug) {
            router.push(`/articles/${slug}`);
        }
    }
};


</script>




<template>
    <div v-if="isLoading" class="notifLoadingContainer">
        <div class="notifSpinner"></div>
    </div>
    <div v-else class="notifPageContainer">
        <h1 class="notifPageTitle">Notifications</h1>
        <template v-if="error">
            <div class="notifError">{{ error }}</div>
        </template>
        <template v-else>
            <template v-if="notifications.length === 0">
                <div class="notifEmpty">
                    No notifications yet. Subscribed breaking news alerts will appear
                    here.
                </div>
            </template>
            <template v-else>
                <div class="notifList">
                    <div v-for="item in notifications" :key="item.id" @click="() => handleNotificationClick(item)"
                        :class="`notifCard ${item.read ? 'read' : 'unread'}`">
                        <div :class="`notifIconBox ${item.read ? 'readIcon' : 'unreadIcon'}`">
                            <svg class="notifSvgIcon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                        </div>
                        <div class="notifContent">
                            <div class="notifHeaderRow">
                                <h2 :class="`notifTitle ${item.read ? 'readTitle' : 'unreadTitle'}`">
                                    {{ item.title }}
                                </h2>
                                <span class="notifDate">
                                    {{
                                        item.createdAt
                                            ? new Date(item.createdAt).toLocaleDateString()
                                    : ""
                                    }}
                                </span>
                            </div>
                            <p class="notifMessage">{{ item.message }}</p>
                        </div>
                    </div>
                </div>
            </template>
        </template>
    </div>
</template>



<style scoped src="./NotificationsPage.css"></style>
