
import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/views/home/HomePage.vue'
import { api } from '@/services/api.ts';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [

    // PUBLIC PAGES/ROUTES
    {
      path: '/',
      name: 'home',
      component: HomePage,
    },

    {
      path: '/home',
      name: 'home2',
      component: () => import('../views/home/HomePage.vue'),
    },

    {
      path: '/login',
      name: 'login',
      component: () => import('../views/login/LoginPage.vue'),
    },

    {
      path: '/register',
      component: () => import('../views/register/RegisterPage.vue'),
    },

    {
      path: '/forgot-password',
      component: () => import('../views/forgot-password/ForgotPasswordPage.vue'),
    },

    {
      path: '/reset-password',
      component: () => import('../views/reset-password/ResetPasswordPage.vue'),
    },
    {
      path: '/articles/:slug',
      component: () => import('../views/articles/details/ArticleDetailPage.vue'),
    },
    {
      path: '/subscribe',
      component: () => import('../views/subscribe/SubscriptionPage.vue'),
    },



    // AUTHENTICATED PAGES/ROUTES
    {
      path: '/profile',
      component: () => import('../views/profile/ProfilePage.vue'),
      meta: { requiresAuth: true }
    },

    {
      path: '/notifications',
      component: () => import('../views/notifications/NotificationsPage.vue'),
      meta: { requiresAuth: true }
    },


    // AUTHOR PAGES/ROUTES
    {
      path: '/articles/preview/:id',
      component: () => import('../views/articles/preview/ArticlePreviewPage.vue'),
      meta: { requiresAuth: true, role: "AUTHOR" }
    },

    {
      path: '/author',
      component: () => import('../views/author/AuthorDashboard.vue'),
      meta: { requiresAuth: true, role: "AUTHOR" }
    },

    {
      path: '/author/studio',
      component: () => import('../views/author/studio/ContentStudioPage.vue'),
      meta: { requiresAuth: true, role: "AUTHOR" }
    },




    // ADMIN PAGES/ROUTES
    {
      path: '/admin',
      component: () => import('../views/admin/AdminPage.vue'),
      meta: { requiresAuth: true, role: "ADMIN" }
    },

    {
      path: '/admin/analytics',
      component: () => import('../views/admin/analytics/AdminAnalyticsPage.vue'),
      meta: { requiresAuth: true, role: "ADMIN" }
    },

    {
      path: '/admin/users',
      component: () => import('../views/admin/users/UsersManagementPage.vue'),
      meta: { requiresAuth: true, role: "ADMIN" }
    },

    {
      path: '/admin/subscribers',
      component: () => import('../views/admin/subscribers/SubscribersManagementPage.vue'),
      meta: { requiresAuth: true, role: "ADMIN" }
    },

  ],
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !api.isAuthenticated()) return "/login";
  if (to.meta.role === "ADMIN" && !api.isAdmin()) return "/";
  if (to.meta.role === "AUTHOR" && !api.isAuthor() && !api.isAdmin())
    return "/";
})

export default router
