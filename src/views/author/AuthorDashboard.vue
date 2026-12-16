<script setup lang="ts">
import { useRouter } from "vue-router";
import { ref, onMounted } from "vue";
import { api } from "../../services/api";

interface Article {
    id: number;
    title: string;
    slug: string;
    status: string;
    categoryName?: string;
    createdAt?: string;
}


const router = useRouter();

const articles = ref<Article[]>([]);

const loading = ref(true);

const statusMessage = ref<{ text: string; isError: boolean } | null>(null);

const articleToDelete = ref<Article | null>(null);



onMounted(() => {
    if (!api.isAuthenticated() || (!api.isAuthor() && !api.isAdmin())) {
        router.push("/login");
        return;
    }

    fetchMyArticles();
});

const showNotification = (text: string, isError = false) => {
    statusMessage.value = { text, isError };
    setTimeout(() => (statusMessage.value = null), 5000);
};

const fetchMyArticles = async () => {
    loading.value = true;
    try {
        const res = await api.getMyArticles();
        articles.value = res.data || res || [];
    } catch (err: any) {
        showNotification(err.message || "Failed to load your articles.", true);
    } finally {
        loading.value = false;
    }
};

const handleDeleteClick = (article: Article) => {
    articleToDelete.value = article;
};

const handleConfirmDelete = async () => {
    if (!articleToDelete.value) return;
    const targetId = articleToDelete.value.id;
    articleToDelete.value = null;

    try {
        await api.deleteArticle(targetId);
        articles.value = articles.value.filter((a) => a.id !== targetId);
        showNotification("Article deleted successfully.");
    } catch (err: any) {
        showNotification(err.message || "Failed to delete article.", true);
    }
};

</script>



<template>
    <div class="authorDashboard">
        <div class="dashboardHeader">
            <div>
                <h1>Author Studio</h1>
                <p>Create, manage, and submit news stories for editorial review.</p>
            </div>
            <RouterLink to="/author/studio" class="createNewBtn">
                + Create New Article
            </RouterLink>
        </div>
        <template v-if="statusMessage">
            <div :class="`notificationBanner ${statusMessage.isError ? 'errorBanner' : 'successBanner'}`">
                {{ statusMessage.text }}
            </div>
        </template>
        <template v-if="loading">
            <div class="dashboardLoading">Loading your articles...</div>
        </template>
        <template v-else>
            <template v-if="articles.length === 0">
                <div class="noArticlesState">
                    <p>You haven't written any stories yet.</p>
                    <RouterLink to="/author/studio" class="createNewBtn" :style="{ marginTop: '16px' }">
                        Write Your First Story
                    </RouterLink>
                </div>
            </template>
            <template v-else>
                <div class="articlesTableWrapper">
                    <table class="articlesTable">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Category</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="article in articles" :key="article.id">
                                <td class="titleCell">
                                    <RouterLink :to="`/articles/${article.slug}`">
                                        {{ article.title }}
                                    </RouterLink>
                                </td>
                                <td>{{ article.categoryName || "Uncategorized" }}</td>
                                <td>
                                    <span :class="`statusPill ${article.status.toLowerCase() || ''}`">
                                        {{ article.status }}
                                    </span>
                                </td>
                                <td>
                                    {{
                                        article.createdAt
                                            ? new Date(article.createdAt).toLocaleDateString()
                                    : ""
                                    }}
                                </td>
                                <td class="actionCell">
                                    <RouterLink :to="`/articles/preview/${article.id}`" class="previewBtn" :style="{
                                        background: '#111',
                                        color: '#fff',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        textDecoration: 'none',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        marginRight: '6px',
                                    }">
                                        Preview
                                    </RouterLink>
                                    <RouterLink :to="`/author/studio?id=${article.id}`" class="editBtn">
                                        Edit
                                    </RouterLink>
                                    <button @click="() => handleDeleteClick(article)" class="deleteBtn">
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </template>
        </template>
        <template v-if="articleToDelete">
            <div class="modalOverlay">
                <div class="modalCard">
                    <div class="modalHeader">
                        <h4>Confirm Article Deletion</h4>
                    </div>
                    <div class="modalBody">
                        <p>
                            Are you sure you want to delete this article? (
                            <strong :style="{ color: '#111' }">
                                {{ articleToDelete.title }}
                            </strong>
                            )
                        </p>
                    </div>
                    <div class="modalFooter">
                        <button type="button" @click="() => (articleToDelete = null)" class="modalCancelBtn">
                            Cancel
                        </button>
                        <button type="button" @click="handleConfirmDelete" class="modalConfirmBtn">
                            Yes, Delete
                        </button>
                    </div>
                </div>
            </div>
        </template>
    </div>
</template>


<style scoped src="./AuthorDashboard.css"></style>