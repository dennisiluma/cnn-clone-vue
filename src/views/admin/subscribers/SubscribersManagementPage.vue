<script setup lang="ts">

import { useRouter } from "vue-router";
import { ref, onMounted } from "vue";
import { api } from "@/services/api";


interface SubscriberItem {
    id: number;
    email: string;
    active: boolean;
    createdAt?: string;
}


const router = useRouter();

const subscribers = ref<SubscriberItem[]>([]);

const loading = ref(true);

const statusMessage = ref<{ text: string; isError: boolean } | null>(null);

const subscriberToUnsubscribe = ref<SubscriberItem | null>(null);

const showNotification = (text: string, isError = false) => {
    statusMessage.value = { text, isError };
    setTimeout(() => (statusMessage.value = null), 5000);
};

const fetchSubscribers = async () => {
    if (!api.isAuthenticated() || !api.isAdmin()) {
        router.push("/login");
        return;
    }

    loading.value = true;
    try {
        const res = await api.getAllSubscribers();
        subscribers.value = res.data || res || [];
    } catch (err: any) {
        showNotification(
            err.message || "Failed to load newsletter subscribers.",
            true,
        );
    } finally {
        loading.value = false;
    }
};


onMounted(() => {
    fetchSubscribers();
});


const handleUnsubscribeClick = (sub: SubscriberItem) => {
    subscriberToUnsubscribe.value = sub;
};

const handleConfirmUnsubscribe = async () => {
    if (!subscriberToUnsubscribe.value) return;
    const targetEmail = subscriberToUnsubscribe.value.email;
    subscriberToUnsubscribe.value = null;

    try {
        await api.adminUnsubscribe(targetEmail);
        subscribers.value = subscribers.value.filter(
            (s) => s.email !== targetEmail,
        );
        showNotification(`Successfully unsubscribed ${targetEmail}.`);
    } catch (err: any) {
        showNotification(err.message || "Failed to unsubscribe user.", true);
    }
};

</script>



<template>
    <div v-if="loading" class="adminLoading">
        Loading Newsletter Subscribers...
    </div>
    <div v-else class="adminContainer">
        <div class="adminHeaderSection">
            <div class="adminTitleGroup">
                <h1>Newsletter Subscribers</h1>
                <p>Manage active email alert subscribers and subscriber list status</p>
            </div>
            <div>
                <RouterLink to="/admin" class="backHubBtn">
                    ← Back to Command Center
                </RouterLink>
            </div>
        </div>
        <template v-if="statusMessage">
            <div :class="`notificationBanner ${statusMessage.isError ? 'errorBanner' : 'successBanner'}`">
                {{ statusMessage.text }}
            </div>
        </template>
        <div class="adminSection">
            <div class="sectionHeader">
                <h3>Active Subscribers Directory ({{ subscribers.length }})</h3>
            </div>
            <template v-if="subscribers.length === 0">
                <div class="emptyStateCard">
                    No active newsletter subscribers recorded yet.
                </div>
            </template>
            <template v-else>
                <div class="adminTableWrapper">
                    <table class="adminTable">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Email Address</th>
                                <th>Status</th>
                                <th>Subscribed Date</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="sub in subscribers" :key="sub.id">
                                <td>{{ sub.id }}</td>
                                <td>
                                    <strong>{{ sub.email }}</strong>
                                </td>
                                <td>
                                    <span :class="`statusPill ${sub.active ? 'published' : 'draft'}`">
                                        {{ sub.active ? "ACTIVE" : "INACTIVE" }}
                                    </span>
                                </td>
                                <td>
                                    {{
                                        sub.createdAt
                                            ? new Date(sub.createdAt).toLocaleDateString()
                                    : "N/A"
                                    }}
                                </td>
                                <td>
                                    <button @click="() => handleUnsubscribeClick(sub)" class="deleteItemBtn"
                                        :style="{ padding: '6px 12px', fontSize: '12px' }">
                                        Unsubscribe
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </template>
        </div>
        <template v-if="subscriberToUnsubscribe">
            <div class="modalOverlay">
                <div class="modalCard">
                    <div class="modalHeader">
                        <h4>Confirm Unsubscription</h4>
                    </div>
                    <div class="modalBody">
                        <p>
                            Are you sure you want to unsubscribe
                            <strong :style="{ color: '#111' }">
                                {{ subscriberToUnsubscribe.email }}
                            </strong>
                            from newsletter alerts?
                        </p>
                    </div>
                    <div class="modalFooter">
                        <button type="button" @click="() => (subscriberToUnsubscribe = null)" class="modalCancelBtn">
                            Cancel
                        </button>
                        <button type="button" @click="handleConfirmUnsubscribe" class="modalConfirmBtn">
                            Yes, Unsubscribe
                        </button>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>



<style scoped src="./SubscribersManagementPage.css"></style>
