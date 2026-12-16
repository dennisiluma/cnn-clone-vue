<script lang="ts" setup>


import { useRouter, useRoute } from "vue-router";
import { ref, computed, watch } from "vue";
const route = useRoute();
import { api } from "../../../services/api";


interface ArticleResponse {
    id: number;
    title: string;
    content: string;
    coverImageUrl?: string;
    authorImageUrl?: string;
    status: string;
    categoryName?: string;
    authorUsername?: string;
    createdAt?: string;
}

const articleId = computed(() => Number(route.params.id));

const router = useRouter();

const article = ref<ArticleResponse | null>(null);

const loading = ref(true);

const error = ref("");




watch(
    [articleId],
    () => {
        if (!api.isAuthenticated() || (!api.isAuthor() && !api.isAdmin())) {
            router.push("/login");
            return;
        }

        api
            .previewArticle(articleId.value)
            .then((res) => {
                article.value = res.data || res;
            })
            .catch((err) => {
                error.value = err.message || "Failed to load article preview.";
            })
            .finally(() => {
                loading.value = false;
            });
    },
    { immediate: true },
);

</script>

<template>
    <div v-if="loading" class="previewLoading">
        Loading secure article preview...
    </div>
    <div v-else-if="error || !article" class="previewErrorContainer">
        <h2>Preview Access Denied</h2>
        <p>{{ error || "Unable to retrieve article preview." }}</p>
        <RouterLink to="/author" class="backStudioBtn">
            Back to Author Studio
        </RouterLink>
    </div>
    <div v-else class="previewContainer">
        <div class="previewTopBar">
            <span :class="`statusPill ${article.status.toLowerCase() || ''}`">
                PREVIEW MODE: {{ article.status }}
            </span>
            <div class="previewTopBarActions">
                <RouterLink :to="`/author/studio?id=${article.id}`" class="editDraftBtn">
                    Edit Article
                </RouterLink>
                <RouterLink to="/author" class="backStudioBtn">
                    Back to Studio
                </RouterLink>
            </div>
        </div>
        <article class="previewArticleContent">
            <div class="articleMetaHeader">
                <span class="categoryBadge">
                    {{ article.categoryName || "General" }}
                </span>
                <div class="authorMetaWrapper">
                    <template v-if="article.authorImageUrl">
                        <img :src="article.authorImageUrl" :alt="article.authorUsername || 'Author'"
                            class="authorAvatar" />
                    </template>
                    <span>By {{ article.authorUsername || "CNN Editorial" }}</span>
                </div>
            </div>
            <h1 class="previewTitle">{{ article.title }}</h1>
            <template v-if="article.coverImageUrl">
                <div class="previewCoverWrapper">
                    <img :src="article.coverImageUrl" :alt="article.title" class="previewCoverImg" />
                </div>
            </template>
            <div class="previewBody" v-html="article.content" />
        </article>
    </div>
</template>



<style scoped src="./ArticlePreviewPage.css"></style>