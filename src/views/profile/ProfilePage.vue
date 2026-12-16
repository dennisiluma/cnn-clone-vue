<script setup lang="ts">
import { useRouter } from "vue-router";
import { ref, onMounted } from "vue";
import { api } from "../../services/api";


interface Article {
    id: number;
    title: string;
    slug: string;
    status: string;
    coverImageUrl?: string;
    categoryName?: string;
    createdAt?: string;
}

interface UserProfile {
    id: number;
    username: string;
    email: string;
    profilePictureUrl?: string;
    roles: string[];
}

const router = useRouter();

const fileInputRef = ref<HTMLInputElement | null>(null);

const profile = ref<UserProfile | null>(null);

const myArticles = ref<Article[]>([]);

const isUserAuthor: any = api.isAuthor() || api.isAdmin();

const activeTab = ref<"articles" | "security">(
    isUserAuthor ? "articles" : "security",
);

const oldPassword = ref("");

const newPassword = ref("");

const passwordMessage = ref({ text: "", isError: false });

const passwordLoading = ref(false);

const loading = ref(true);

const uploadingImage = ref(false);

const error = ref("");


const fetchUserData = async () => {
    loading.value = true;
    error.value = "";
    try {
        // if (!api.isAuthenticated()) {
        //     router.push("/login");
        //     return;
        // }

        const profileRes = await api.getMyProfile();
        const profileData = profileRes.data || profileRes;
        profile.value = profileData;

        // Only fetch articles if the user has author privileges
        if (api.isAuthor() || api.isAdmin()) {
            const articlesRes = await api.getMyArticles().catch(() => ({ data: [] }));
            myArticles.value = articlesRes.data || articlesRes || [];
        }
    } catch (err: any) {
        error.value = err.message || "Failed to load profile data.";
    } finally {
        loading.value = false;
    }
};


onMounted(() => {
    fetchUserData();
});

const handleFileChange = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    uploadingImage.value = true;
    try {
        await api.uploadProfilePicture(file);
        const profileRes = await api.getMyProfile();
        profile.value = profileRes.data || profileRes;
    } catch (err: any) {
        alert(err.message || "Failed to upload profile picture.");
    } finally {
        uploadingImage.value = false;
    }
};


const handlePasswordChange = async (e: SubmitEvent) => {
    e.preventDefault();
    if (!oldPassword.value || !newPassword.value) return;

    passwordLoading.value = true;
    passwordMessage.value = { text: "", isError: false };

    try {
        await api.changePassword({
            oldPassword: oldPassword.value,
            newPassword: newPassword.value,
        });
        passwordMessage.value = {
            text: "Password changed successfully!",
            isError: false,
        };
        oldPassword.value = "";
        newPassword.value = "";
    } catch (err: any) {
        passwordMessage.value = {
            text: err.message || "Failed to change password.",
            isError: true,
        };
    } finally {
        passwordLoading.value = false;
    }
};

</script>




<template>
    <div v-if="loading" class="profileLoading">Loading your profile...</div>
    <div v-else-if="error || !profile" class="profileErrorContainer">
        <h2>Session Expired or Unauthorized</h2>
        <p>{{ error || "Please log in to view your profile." }}</p>
        <RouterLink to="/login" class="loginRedirectBtn">Log In</RouterLink>
    </div>
    <div v-else class="profileContainer">
        <div class="profileHeaderCard">
            <div class="avatarSection">
                <div class="avatarWrapper" @click="() => fileInputRef?.click()" title="Click to change profile picture">
                    <img :src="encodeURI(
                        profile.profilePictureUrl ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&amp;auto=format&amp;fit=crop',
                    )
                        " :alt="profile.username" />
                    <div class="avatarOverlay">
                        <span>{{ uploadingImage ? "Uploading..." : "Edit" }}</span>
                    </div>
                </div>
                <input type="file" ref="fileInputRef" @change="handleFileChange" accept="image/*"
                    :style="{ display: 'none' }" />
            </div>
            <div class="profileInfoText">
                <h1>{{ profile.username }}</h1>
                <p class="profileEmail">{{ profile.email }}</p>
                <div class="roleBadges">
                    <span v-for="role in profile.roles" :key="role" class="roleBadge">
                        {{ role }}
                    </span>
                </div>
            </div>
        </div>
        <div class="profileTabs">
            <template v-if="isUserAuthor">
                <button :class="`tabBtn ${activeTab === 'articles' ? 'active' : ''}`"
                    @click="() => (activeTab = 'articles')">
                    My Articles ({{ myArticles.length }})
                </button>
            </template>
            <button :class="`tabBtn ${activeTab === 'security' ? 'active' : ''}`"
                @click="() => (activeTab = 'security')">
                Security & Password
            </button>
        </div>
        <template v-if="isUserAuthor && activeTab === 'articles'">
            <div class="tabContent">
                <div class="tabContentHeader">
                    <h3>Your Submissions & Stories</h3>
                    <RouterLink to="/author/studio" class="createArticleBtn">
                        + Write New Article
                    </RouterLink>
                </div>
                <template v-if="myArticles.length === 0">
                    <div class="noArticlesBox">
                        <p>You haven&apos;t written any articles yet.</p>
                    </div>
                </template>
                <template v-else>
                    <div class="myArticlesList">
                        <div v-for="article in myArticles" :key="article.id" class="myArticleCard">
                            <div class="myArticleDetails">
                                <div class="articleMetaRow">
                                    <template v-if="article.categoryName">
                                        <span class="catTag">{{ article.categoryName }}</span>
                                    </template>
                                    <span :class="`statusTag ${article.status.toLowerCase() || ''}`">
                                        {{ article.status }}
                                    </span>
                                </div>
                                <h4>
                                    <RouterLink :to="`/articles/${article.slug}`">
                                        {{ article.title }}
                                    </RouterLink>
                                </h4>
                                <span class="dateTag">
                                    Created:
                                    {{
                                        article.createdAt
                                            ? new Date(article.createdAt).toLocaleDateString()
                                            : ""
                                    }}
                                </span>
                            </div>
                        </div>
                    </div>
                </template>
            </div>
        </template>
        <template v-if="!isUserAuthor || activeTab === 'security'">
            <div class="tabContent">
                <div class="tabContentHeader">
                    <h3>Change Password</h3>
                </div>
                <form @submit="handlePasswordChange" class="passwordForm">
                    <template v-if="passwordMessage.text">
                        <div :class="passwordMessage.isError ? 'authError' : 'authSuccess'">
                            {{ passwordMessage.text }}
                        </div>
                    </template>
                    <div class="formGroup">
                        <label>Current Password</label>
                        <input type="password" v-model="oldPassword" required placeholder="Enter current password" />
                    </div>
                    <div class="formGroup">
                        <label>New Password</label>
                        <input type="password" v-model="newPassword" required
                            placeholder="Enter new password (min 6 characters)" />
                    </div>
                    <button type="submit" class="submitBtn" :disabled="passwordLoading">
                        {{ passwordLoading ? "Updating Password..." : "Update Password" }}
                    </button>
                </form>
            </div>
        </template>
    </div>
</template>




<style scoped src="./ProfilePage.css"></style>