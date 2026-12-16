<script setup lang="ts">
import { useRoute } from "vue-router";
import { ref, computed, watch } from "vue";
const route = useRoute();
import { api } from "../../services/api";

interface Article {
  id: number;
  title: string;
  summary: string;
  slug: string;
  coverImageUrl?: string;
  authorImageUrl?: string;
  category?: { name: string };
  authorUsername?: string;
  createdAt?: string;
}

const categoryParam = computed(() => String(route.query.category ?? ""));

const articles = ref<Article[]>([]);

const keyword = ref("");

const loading = ref(true);

const error = ref("");

const fetchArticles = async (cat?: string, kw?: string) => {
  loading.value = true;
  error.value = "";
  try {
    const res = await api.getPublishedArticles(
      cat || undefined,
      kw || undefined,
      0,
      12,
    );
    const dataList = Array.isArray(res)
      ? res
      : res.data?.content || res.data || [];
    articles.value = dataList;
  } catch (err: any) {
    error.value = err.message || "Failed to load news articles.";
  } finally {
    loading.value = false;
  }
};

watch(
  [categoryParam],
  () => {
    fetchArticles(categoryParam.value || undefined, keyword.value);
  },
  { immediate: true },
);

const handleSearchSubmit = (e: any) => {
  e.preventDefault();
  fetchArticles(categoryParam.value || undefined, keyword.value);
};

const featuredArticle = computed(() => articles.value[0]);

const remainingArticles = computed(() => articles.value.slice(1));



</script>

<template>
  <div class="homeContainer">
    <div class="homeHeaderBar">
      <div class="headerTitleArea">
        <h1>
          {{
            categoryParam
              ? `${categoryParam} News`
              : "Breaking News & Top Stories"
          }}
        </h1>
        <p>Real-time updates, global insights, and investigative journalism.</p>
      </div>
      <form @submit="handleSearchSubmit" class="searchForm">
        <input type="text" placeholder="Search news..." v-model="keyword" />
        <button type="submit">Search</button>
      </form>
    </div>
    <template v-if="error">
      <div class="homeError">{{ error }}</div>
    </template>
    <template v-if="loading">
      <div class="homeLoading">Loading latest headlines...</div>
    </template>
    <template v-else>
      <template v-if="articles.length === 0">
        <div class="noArticles">No articles found matching your criteria.</div>
      </template>
      <template v-else>
        <template
          v-if="!keyword &amp;&amp; !categoryParam &amp;&amp; featuredArticle"
        >
          <div class="heroSection">
            <div class="heroImageWrapper">
              <img
                :src="
                  featuredArticle.coverImageUrl ||
                  'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&amp;auto=format&amp;fit=crop'
                "
                :alt="featuredArticle.title"
              />
            </div>
            <div class="heroContent">
              <span class="breakingBadge">Breaking News</span>
              <h2>
                <RouterLink :to="`/articles/${featuredArticle.slug}`">
                  {{ featuredArticle.title }}
                </RouterLink>
              </h2>
              <p>{{ featuredArticle.summary }}</p>
              <div :class="`articleMeta authorMetaWrapper`">
                <template v-if="featuredArticle.authorImageUrl">
                  <img
                    :src="featuredArticle.authorImageUrl"
                    :alt="featuredArticle.authorUsername || 'Author'"
                    class="authorAvatar"
                  />
                </template>
                <span>
                  By {{ featuredArticle.authorUsername || "CNN Editorial" }}
                </span>
              </div>
            </div>
          </div>
        </template>
        <div class="articlesGrid">
          <RouterLink
            v-for="(article) in (!keyword &amp;&amp; !categoryParam ? remainingArticles : articles)"
            :key="article.id"
            :to="`/articles/${article.slug}`"
            class="articleCardLink"
          >
            <div class="articleCard">
              <div class="cardImageWrapper">
                <img
                  :src="
                    article.coverImageUrl ||
                    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&amp;auto=format&amp;fit=crop'
                  "
                  :alt="article.title"
                />
                <template v-if="article.category?.name">
                  <span class="categoryBadge">{{ article.category.name }}</span>
                </template>
              </div>
              <div class="cardContent">
                <h3>{{ article.title }}</h3>
                <p>{{ article.summary }}</p>
                <div :class="`cardFooter authorMetaWrapper`">
                  <template v-if="article.authorImageUrl">
                    <img
                      :src="article.authorImageUrl"
                      :alt="article.authorUsername || 'Author'"
                      class="authorAvatar"
                    />
                  </template>
                  <span>
                    {{
                      article.authorUsername
                        ? `By ${article.authorUsername}`
                        : "CNN Wire"
                    }}
                  </span>
                </div>
              </div>
            </div>
          </RouterLink>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped src="./HomePage.css"></style>
