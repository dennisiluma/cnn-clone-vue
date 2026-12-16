<script setup lang="ts">

import { useRouter } from "vue-router";
import { ref, watch } from "vue";
import { api } from "@/services/api";


interface UserItem {
    id: number;
    username: string;
    email: string;
    provider: string;
    roles: string[];
    profilePictureUrl?: string;
}

const router = useRouter();

const users = ref<UserItem[]>([]);

const roleFilter = ref<string>("");

const targetIdentifier = ref("");

const targetRole = ref("AUTHOR");

const showRemoveModal = ref(false);

const loading = ref(true);

const statusMessage = ref<{ text: string; isError: boolean } | null>(null);



const showNotification = (text: string, isError = false) => {
    statusMessage.value = { text, isError };
    setTimeout(() => (statusMessage.value = null), 5000);
};

const fetchUsersData = async () => {
    if (!api.isAuthenticated() || !api.isAdmin()) {
        router.push("/login");
        return;
    }

    loading.value = true;
    try {
        const usersRes = await api.getAllUsers(roleFilter.value || undefined);
        users.value = usersRes.data || usersRes || [];
    } catch (err: any) {
        showNotification(err.message || "Failed to load user directory.", true);
    } finally {
        loading.value = false;
    }
};



watch(
    [roleFilter],
    () => {
        fetchUsersData();
    },
    { immediate: true },
);



const handleAddRole = async (e: SubmitEvent) => {
    e.preventDefault();
    if (!targetIdentifier.value) return;

    try {
        await api.addRoleToUser(targetIdentifier.value, targetRole.value);
        showNotification(
            `Role ${targetRole.value} successfully assigned to ${targetIdentifier.value}!`,
        );
        targetIdentifier.value = "";
        fetchUsersData();
    } catch (err: any) {
        showNotification(err.message || "Failed to assign role.", true);
    }
};



const handleTriggerRemoveRole = (e: SubmitEvent) => {
    e.preventDefault();
    if (!targetIdentifier.value) return;
    showRemoveModal.value = true;
};

const handleConfirmRemoveRole = async () => {
    showRemoveModal.value = false;
    try {
        await api.removeRoleFromUser(targetIdentifier.value, targetRole.value);
        showNotification(
            `Role ${targetRole.value} successfully removed from ${targetIdentifier.value}!`,
        );
        targetIdentifier.value = "";
        fetchUsersData();
    } catch (err: any) {
        showNotification(err.message || "Failed to remove role.", true);
    }
};

</script>



<template>
    <div v-if="loading" class="adminLoading">
        Loading User & Role Management...
    </div>
    <div v-else class="adminContainer">
        <div class="adminHeaderSection">
            <div class="adminTitleGroup">
                <h1>User & Role Management</h1>
                <p>
                    Inspect registered platform accounts, filter by user roles, and manage
                    access permissions.
                </p>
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
                <h3>Access Permission Controls</h3>
            </div>
            <div class="categoryManagementGrid" :style="{ alignItems: 'start' }">
                <form @submit="handleAddRole" class="adminFormCard">
                    <h4>Assign Role to User</h4>
                    <div class="formGroup">
                        <label>Username or Email</label>
                        <input type="text" v-model="targetIdentifier" placeholder="Enter user's username or email..."
                            required />
                    </div>
                    <div class="formGroup">
                        <label>Role to Assign</label>
                        <select v-model="targetRole">
                            <option value="AUTHOR">AUTHOR</option>
                            <option value="ADMIN">ADMIN</option>
                            <option value="USER">USER</option>
                        </select>
                    </div>
                    <button type="submit" class="adminSubmitBtn">Assign Role</button>
                </form>
                <form @submit="handleTriggerRemoveRole" class="adminFormCard">
                    <h4>Revoke Role from User</h4>
                    <div class="formGroup">
                        <label>Username or Email</label>
                        <input type="text" v-model="targetIdentifier" placeholder="Enter user's username or email..."
                            required />
                    </div>
                    <div class="formGroup">
                        <label>Role to Revoke</label>
                        <select v-model="targetRole">
                            <option value="AUTHOR">AUTHOR</option>
                            <option value="ADMIN">ADMIN</option>
                            <option value="USER">USER</option>
                        </select>
                    </div>
                    <button type="submit" class="deleteItemBtn" :style="{
                        padding: '10px 20px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        width: '100%',
                    }">
                        Revoke Role
                    </button>
                </form>
            </div>
        </div>
        <div class="adminSection">
            <div class="sectionHeader" :style="{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
            }">
                <h3>Registered Users Directory ({{ users.length }})</h3>
                <div class="filterGroup" :style="{ display: 'flex', gap: '8px', alignItems: 'center' }">
                    <label :style="{
                        fontSize: '12px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                    }">
                        Filter Role:
                    </label>
                    <select v-model="roleFilter" :style="{
                        padding: '8px 12px',
                        borderRadius: '4px',
                        border: '1px solid #ccc',
                        background: '#fff',
                        fontWeight: 600,
                    }">
                        <option value="">Everybody (All)</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="AUTHOR">AUTHOR</option>
                        <option value="USER">USER</option>
                    </select>
                </div>
            </div>
            <template v-if="users.length === 0">
                <div class="emptyStateCard">
                    No users found matching the selected role criteria.
                </div>
            </template>
            <template v-else>
                <div class="adminTableWrapper">
                    <table class="adminTable">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Provider</th>
                                <th>Assigned Roles</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="u in users" :key="u.id">
                                <td>{{ u.id }}</td>
                                <td>
                                    <strong>{{ u.username }}</strong>
                                </td>
                                <td>{{ u.email }}</td>
                                <td>{{ u.provider }}</td>
                                <td>
                                    <div :style="{ display: 'flex', gap: '4px', flexWrap: 'wrap' }">
                                        <span v-for="r in u.roles" :key="r" class="roleBadge" :style="{
                                            background: '#111',
                                            color: '#fff',
                                            padding: '3px 8px',
                                            borderRadius: '4px',
                                            fontSize: '11px',
                                            fontWeight: 700,
                                        }">
                                            {{ r }}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </template>
        </div>
        <template v-if="showRemoveModal">
            <div class="modalOverlay">
                <div class="modalCard">
                    <div class="modalHeader">
                        <h4>Confirm Role Revocation</h4>
                    </div>
                    <div class="modalBody">
                        <p>
                            Are you sure you want to remove role
                            <strong :style="{ color: '#cc0000' }">{{ targetRole }}</strong>
                            from
                            <strong :style="{ color: '#111' }">{{ targetIdentifier }}</strong>
                            ?
                        </p>
                    </div>
                    <div class="modalFooter">
                        <button type="button" @click="() => (showRemoveModal = false)" class="modalCancelBtn">
                            Cancel
                        </button>
                        <button type="button" @click="handleConfirmRemoveRole" class="modalConfirmBtn">
                            Yes, Revoke
                        </button>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>



<style scoped src="./UsersManagementPage.css"></style>