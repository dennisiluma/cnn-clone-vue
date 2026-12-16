<script lang="ts" setup>
import { useRouter, useRoute } from "vue-router";
import { ref, computed, onMounted, onUnmounted } from "vue";
const route = useRoute();
import { api } from "../../services/api";

import NotificationBell from "../notificationbell/NotificationBell.vue";


interface Category {
    id: number;
    name: string;
}

const isAuth = ref(false);

const isAdmin = ref(false);

const isAuthor = ref(false);

const mobileMenuOpen = ref(false);

const categories = ref<Category[]>([]);

const router = useRouter();

const pathname = computed(() => route.path);


const checkAuthStatus = () => {
    isAuth.value = api.isAuthenticated();
    isAdmin.value = api.isAdmin();
    isAuthor.value = api.isAuthor();
};


onMounted(() => {
    checkAuthStatus();

    const handleAuthChange = () => {
        checkAuthStatus();
    };

    window.addEventListener("auth-change", handleAuthChange);

    api
        .getAllCategories()
        .then((res) => {
            if (res.data) categories.value = res.data;
        })
        .catch((err) => console.error("Failed to load categories", err));

    onUnmounted(() => {
        window.removeEventListener("auth-change", handleAuthChange);
    });
});


const handleLogout = () => {
  api.logout();
  mobileMenuOpen.value = false;
  router.push("/login");
};

const closeMenu = () => (mobileMenuOpen.value = false);

</script>



<template>
  <header class="navbar">
    <div class="topBar">
      <RouterLink to="/" class="logo" @click="closeMenu">CNN</RouterLink>
      <button class="mobileMenuToggle" @click="() => (mobileMenuOpen = !mobileMenuOpen)"
        aria-label="Toggle Navigation Menu">
        <span :class="`hamburgerLine ${mobileMenuOpen ? 'open' : ''}`"></span>
        <span :class="`hamburgerLine ${mobileMenuOpen ? 'open' : ''}`"></span>
        <span :class="`hamburgerLine ${mobileMenuOpen ? 'open' : ''}`"></span>
      </button>
      <div :class="`navActions ${mobileMenuOpen ? 'mobileOpen' : ''}`">
        <RouterLink to="/" :class="`navLink ${pathname === '/' ? 'activeNavLink' : ''}`" @click="closeMenu">
          Home
        </RouterLink>


        <template v-if="isAdmin">
          <RouterLink to="/admin" :class="`navLink ${pathname.startsWith('/admin') ? 'activeNavLink' : ''}`"
            @click="closeMenu">
            ⚙️ Admin
          </RouterLink>
        </template>
        <template v-if="isAuthor">
          <RouterLink to="/author" :class="`navLink ${pathname.startsWith('/author') ? 'activeNavLink' : ''}`"
            @click="closeMenu">
            ✍️ My Articles
          </RouterLink>
        </template>
        <template v-if="isAuth">
          <div class="authGroup">
            <NotificationBell/>
            <RouterLink to="/profile" :class="`navLink ${pathname === '/profile' ? 'activeNavLink' : ''}`"
              @click="closeMenu">
              Profile
            </RouterLink>
            <button @click="handleLogout" class="logoutBtn">Log Out</button>
          </div>
        </template>
        <template v-else>
          <div class="guestGroup">
            <RouterLink to="/login" class="btnLogin" @click="closeMenu">
              Log In
            </RouterLink>
            <RouterLink to="/register" class="btnRegister" @click="closeMenu">
              Register
            </RouterLink>
          </div>
        </template>
      </div>
    </div>
    <nav class="subNav">
      <RouterLink v-for="cat in categories" :key="cat.id" :to="`/?category=${encodeURIComponent(cat.name)}`"
        @click="closeMenu">
        {{ cat.name }}
      </RouterLink>
    </nav>
  </header>
</template>




<style scoped src="./Navbar.css"></style>
