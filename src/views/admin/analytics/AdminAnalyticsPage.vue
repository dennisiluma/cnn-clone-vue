<script setup lang="ts">

import { useRouter } from "vue-router";
import { ref, onMounted } from "vue";
import { api } from "@/services/api";


interface PlatformStats {
  totalUsers: number;
  totalAdmins: number;
  totalAuthors: number;
  totalRegularUsers: number;
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  totalCategories: number;
  totalComments: number;
  totalSubscribers: number;
  articlesPerCategory: Record<string, number>;
  averageNewUsersPerDay: number;
  averageNewUsersPerWeek: number;
  averageNewUsersPerMonth: number;
}


const router = useRouter();

const stats = ref<PlatformStats | null>(null);

const loading = ref(true);

const error = ref("");


onMounted(() => {
  if (!api.isAuthenticated() || !api.isAdmin()) {
    router.push("/login");
    return;
  }

  api
    .getPlatformStats()
    .then((res) => {
      stats.value = res.data || res;
    })
    .catch((err) => {
      error.value = err.message || "Failed to load platform analytics.";
    })
    .finally(() => {
      loading.value = false;
    });
});



</script>



<template>
  <div v-if="loading" class="analyticsLoading">
    Crunching platform metrics and statistics...
  </div>
  <div v-else-if="error || !stats" class="analyticsErrorContainer">
    <h2>Access Restricted or Error</h2>
    <p>{{ error || "Unable to fetch analytics data." }}</p>
    <RouterLink to="/admin" class="backAdminBtn">
      Return to Command Center
    </RouterLink>
  </div>
  <div v-else class="analyticsContainer">
    <div class="analyticsHeader">
      <div>
        <h1>Platform Analytics & Statistics</h1>
        <p>
          Real-time telemetry, user acquisition averages, and category
          distribution metrics.
        </p>
      </div>
      <RouterLink to="/admin" class="backAdminBtn">
        ← Back to Dashboard
      </RouterLink>
    </div>
    <div class="metricsGrid">
      <div class="metricCard">
        <h3>Total Users</h3>
        <p class="metricValue">{{ stats.totalUsers }}</p>
        <span class="metricSub">
          Admins: {{ stats.totalAdmins }}| Authors: {{ stats.totalAuthors }}
        </span>
      </div>
      <div class="metricCard">
        <h3>Total Articles</h3>
        <p class="metricValue">{{ stats.totalArticles }}</p>
        <span class="metricSub">
          Published: {{ stats.publishedArticles }}| Drafts:
          {{ stats.draftArticles }}
        </span>
      </div>
      <div class="metricCard">
        <h3>Community Comments</h3>
        <p class="metricValue">{{ stats.totalComments }}</p>
        <span class="metricSub">Active discussions</span>
      </div>
      <div class="metricCard">
        <h3>Newsletter Subscribers</h3>
        <p class="metricValue">{{ stats.totalSubscribers }}</p>
        <span class="metricSub">Active alert recipients</span>
      </div>
    </div>
    <div class="sectionBlock">
      <h2>User Growth & Acquisition Averages</h2>
      <div class="growthGrid">
        <div class="growthCard">
          <span class="growthLabel">Avg. New Users / Day</span>
          <span class="growthValue">{{ stats.averageNewUsersPerDay }}</span>
        </div>
        <div class="growthCard">
          <span class="growthLabel">Avg. New Users / Week</span>
          <span class="growthValue">{{ stats.averageNewUsersPerWeek }}</span>
        </div>
        <div class="growthCard">
          <span class="growthLabel">Avg. New Users / Month</span>
          <span class="growthValue">{{ stats.averageNewUsersPerMonth }}</span>
        </div>
      </div>
    </div>
    <div class="sectionBlock">
      <h2>Articles Breakdown by Category</h2>
      <div class="categoryBreakdownGrid">
        <template v-if="Object.keys(stats.articlesPerCategory).length === 0">
          <p class="noData">No categories or articles recorded yet.</p>
        </template>
        <template v-else>
          <div
            v-for="[categoryName, count] in Object.entries(
              stats.articlesPerCategory,
            )"
            :key="categoryName"
            class="categoryBarCard"
          >
            <span class="catName">{{ categoryName }}</span>
            <div class="catCountBadge">
              {{ count }}{{ count === 1 ? "Article" : "Articles" }}
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>



<style scoped src="./AdminAnalyticsPage.css"></style>