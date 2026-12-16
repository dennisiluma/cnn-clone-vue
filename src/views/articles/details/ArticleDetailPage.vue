<script setup lang="ts">

import { useRouter, useRoute } from "vue-router";
import { ref, computed, watch } from "vue";
const route = useRoute();
import { api } from "../../../services/api";

interface Comment {
    id: number;
    content: string;
    username?: string;
    createdAt?: string;
}

interface Article {
    id: number;
    title: string;
    slug: string;
    content: string;
    coverImageUrl?: string;
    authorImageUrl?: string; // <-- Added author image support
    categoryName?: string;
    authorUsername?: string;
    publishedAt?: string;
    createdAt?: string;
}



const router = useRouter();

const slug = computed(() => String(route.params.slug ?? ""));

const article = ref<Article | null>(null);

const comments = ref<Comment[]>([]);

const newComment = ref("");

const loading = ref(true);

const commentLoading = ref(false);

const showLoginModal = ref(false);

const error = ref("");



watch(
    [slug],
    () => {
        if (!slug.value) return;

        const fetchArticleData = async () => {
            loading.value = true;
            try {
                const articleRes = await api.getArticleBySlug(slug.value);
                const articleData = articleRes.data || articleRes;
                article.value = articleData;

                if (articleData?.id) {
                    const commentsRes = await api.getComments(articleData.id);
                    comments.value = commentsRes.data || commentsRes || [];
                }
            } catch (err: any) {
                error.value = err.message || "Failed to load article.";
            } finally {
                loading.value = false;
            }
        };

        fetchArticleData();
    },
    { immediate: true },
);


const handleAddComment = async (e: any) => {
    e.preventDefault();
    if (!newComment.value.trim() || !article.value) return;

    if (!api.isAuthenticated()) {
        showLoginModal.value = true;
        return;
    }

    commentLoading.value = true;
    try {
        await api.addComment(article.value.id, newComment.value);
        newComment.value = "";
        const commentsRes = await api.getComments(article.value.id);
        comments.value = commentsRes.data || commentsRes || [];
    } catch (err: any) {
        alert(err.message || "Failed to post comment.");
    } finally {
        commentLoading.value = false;
    }
};

</script>





<template>
    <div v-if="loading" class="articleLoading">Loading story...</div>
    <div v-else-if="error || !article" class="articleErrorContainer">
        <h2>Article Not Found</h2>
        <p>
            {{
                error ||
                "The story you are looking for may have been removed or is still in review."
            }}
        </p>
        <RouterLink to="/" class="backHomeBtn">Back to Home</RouterLink>
    </div>
    <main v-else class="articleDetailContainer">
        <div class="articleHeaderSection">
            <template v-if="article.categoryName">
                <span class="articleCategoryBadge">{{ article.categoryName }}</span>
            </template>
            <h1>{{ article.title }}</h1>
            <div class="articleAuthorBar">
                <div class="authorInfo">
                    <div class="articleAuthorMeta">
                        <template v-if="article.authorImageUrl">
                            <img :src="article.authorImageUrl" :alt="article.authorUsername || 'Author'"
                                class="articleAuthorAvatar" />
                        </template>
                        <span class="authorName">
                            By {{ article.authorUsername || "CNN Editorial" }}
                        </span>
                    </div>
                    <span class="publishDate">
                        {{
                            article.publishedAt
                                ? new Date(article.publishedAt).toLocaleString()
                        : ""
                        }}
                    </span>
                </div>
            </div>
        </div>
        <template v-if="article.coverImageUrl">
            <div class="articleCoverWrapper">
                <img :src="encodeURI(article.coverImageUrl)" :alt="article.title" @error="
                    (e: any) => {
                        (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1000&amp;auto=format&amp;fit=crop';
                    }
                " />
            </div>
        </template>
        <div class="articleBodyContent" v-html="article.content" />
        <section class="commentsSection">
            <h3>Discussion ({{ comments.length }})</h3>
            <form @submit="handleAddComment" class="commentForm">
                <textarea :rows="3" v-model="newComment" :placeholder="api.isAuthenticated()
                        ? 'What do you think? Leave a comment...'
                        : 'Log in to join the conversation...'
                    " :disabled="commentLoading" />
                <button type="submit" :disabled="commentLoading || !newComment.trim()">
                    {{ commentLoading ? "Posting..." : "Post Comment" }}
                </button>
            </form>
            <div class="commentsList">
                <template v-if="comments.length === 0">
                    <p class="noComments">
                        No comments yet. Be the first to share your thoughts!
                    </p>
                </template>
                <template v-else>
                    <div v-for="comment in comments" :key="comment.id" class="commentCard">
                        <div class="commentHeader">
                            <span class="commentAuthor">
                                {{ comment.username || "Anonymous" }}
                            </span>
                            <span class="commentDate">
                                {{
                                    comment.createdAt
                                        ? new Date(comment.createdAt).toLocaleDateString()
                                : ""
                                }}
                            </span>
                        </div>
                        <p class="commentText">{{ comment.content }}</p>
                    </div>
                </template>
            </div>
        </section>
        <template v-if="showLoginModal">
            <div class="modalOverlay" @click="() => (showLoginModal = false)">
                <div class="modalCard" @click="(e: any) => e.stopPropagation()">
                    <div class="modalHeader">
                        <h3>Authentication Required</h3>
                        <button class="closeModalBtn" @click="() => (showLoginModal = false)">
                            &times;
                        </button>
                    </div>
                    <p>
                        Please log in to leave a comment and join the conversation. You will
                        stay right on this page.
                    </p>
                    <div class="modalActions">
                        <button class="cancelBtn" @click="() => (showLoginModal = false)">
                            Cancel
                        </button>
                        <button class="loginRedirectBtn" @click="() => router.push('/login')">
                            Log In Now
                        </button>
                    </div>
                </div>
            </div>
        </template>
    </main>
</template>

<style scoped src="./ArticleDetailPage.css">
</style>