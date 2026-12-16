<script setup lang="ts">
import { useRouter } from "vue-router";
import { ref, onMounted } from "vue";
import { api } from "@/services/api";



interface PendingArticle {
  id: number;
  title: string;
  slug: string;
  authorUsername: string;
  categoryName?: string;
  createdAt?: string;
}

interface Category {
  id: number;
  name: string;
}



const router = useRouter();

const pendingArticles = ref<PendingArticle[]>([]);

const categories = ref<Category[]>([]);

const editingCategoryId = ref<number | null>(null);

const categoryNameInput = ref("");

const loading = ref(true);

const statusMessage = ref<{ text: string; isError: boolean } | null>(null);


const showNotification = (text: string, isError = false) => {
  statusMessage.value = { text, isError };
  setTimeout(() => (statusMessage.value = null), 5000);
};

onMounted(() => {
  fetchHomeData();
});


const fetchHomeData = async () => {
  if (!api.isAuthenticated() || !api.isAdmin()) {
    router.push("/login");
    return;
  }

  loading.value = true;
  try {
    const [articlesRes, categoriesRes] = await Promise.all([
      api.getPendingArticles(),
      api.getAllCategories(),
    ]);

    pendingArticles.value = articlesRes.data || articlesRes || [];
    categories.value = categoriesRes.data || categoriesRes || [];
  } catch (err: any) {
    showNotification(
      err.message || "Failed to load admin dashboard data.",
      true,
    );
  } finally {
    loading.value = false;
  }
};


const handleApproveArticle = async (id: number) => {
  try {
    await api.approveArticle(id);
    showNotification("Article approved and published successfully!");
    pendingArticles.value = pendingArticles.value.filter((a) => a.id !== id);
  } catch (err: any) {
    showNotification(err.message || "Failed to approve article.", true);
  }
};


const handleCategorySubmit = async (e: SubmitEvent) => {
  e.preventDefault();
  if (!categoryNameInput.value.trim()) return;

  try {
    if (editingCategoryId.value !== null) {
      await api.createOrUpdateCategory({
        id: editingCategoryId.value,
        name: categoryNameInput.value,
      });
      showNotification("Category updated successfully!");
    } else {
      await api.createOrUpdateCategory({ name: categoryNameInput.value });
      showNotification("Category created successfully!");
    }

    categoryNameInput.value = "";
    editingCategoryId.value = null;

    const res = await api.getAllCategories();
    categories.value = res.data || res || [];
  } catch (err: any) {
    showNotification(err.message || "Failed to save category.", true);
  }
};

const handleDeleteCategory = async (id: number) => {
  if (!confirm("Are you sure you want to delete this category?")) return;
  try {
    await api.deleteCategory(id);
    showNotification("Category deleted successfully!");
    categories.value = categories.value.filter((c) => c.id !== id);
  } catch (err: any) {
    showNotification(err.message || "Failed to delete category.", true);
  }
};

const handleEditCategoryClick = (cat: Category) => {
  editingCategoryId.value = cat.id;
  categoryNameInput.value = cat.name;
};

const handleCancelCategoryEdit = () => {
  editingCategoryId.value = null;
  categoryNameInput.value = "";
};

</script>




<template>
  <div v-if="loading" class="adminLoading">Loading Admin Command Center...</div>
  <div v-else class="adminContainer">
    <div class="adminHeaderSection">
      <div class="adminTitleGroup">
        <h1>Admin Command Center</h1>
        <p>
          Oversee breaking workflows, article moderation, and news categories.
        </p>
      </div>
      <div class="adminHubNavButtons">
        <RouterLink
          to="/admin/analytics"
          :class="`hubActionBtn analyticsHubBtn`"
        >
          📊 Platform Analytics
        </RouterLink>
        <RouterLink to="/admin/users" :class="`hubActionBtn managementHubBtn`">
          👥 User & Role Management
        </RouterLink>
        <RouterLink
          to="/admin/subscribers"
          :class="`hubActionBtn subscribersHubBtn`"
        >
          📧 Newsletter Subscribers
        </RouterLink>
      </div>
    </div>
    <template v-if="statusMessage">
      <div
        :class="`notificationBanner ${statusMessage.isError ? 'errorBanner' : 'successBanner'}`"
      >
        {{ statusMessage.text }}
      </div>
    </template>
    <div class="adminSection">
      <div class="sectionHeader">
        <h3>
          Stories Awaiting Editorial Review ({{ pendingArticles.length }})
        </h3>
      </div>
      <template v-if="pendingArticles.length === 0">
        <div class="emptyStateCard">
          No pending article submissions found. All caught up!
        </div>
      </template>
      <template v-else>
        <div class="adminTableWrapper">
          <table class="adminTable">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Submitted Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="article in pendingArticles" :key="article.id">
                <td class="titleCell">
                  <RouterLink :to="`/articles/${article.slug}`">
                    {{ article.title }}
                  </RouterLink>
                </td>
                <td>{{ article.authorUsername }}</td>
                <td>{{ article.categoryName || "Uncategorized" }}</td>
                <td>
                  {{
                    article.createdAt
                      ? new Date(article.createdAt).toLocaleDateString()
                      : ""
                  }}
                </td>
                <td
                  class="actionCell"
                  :style="{ display: 'flex', gap: '8px', alignItems: 'center' }"
                >
                  <RouterLink
                    :to="`/articles/preview/${article.id}`"
                    class="previewActionBtn"
                  >
                    Preview
                  </RouterLink>
                  <button
                    @click="() => handleApproveArticle(article.id)"
                    class="approveBtn"
                  >
                    Approve & Publish
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>
    <div class="adminSection">
      <div class="sectionHeader">
        <h3>News Categories Management ({{ categories.length }})</h3>
      </div>
      <div class="categoryManagementGrid">
        <form @submit="handleCategorySubmit" class="adminFormCard">
          <h4>
            {{
              editingCategoryId !== null
                ? "Edit Category"
                : "Create New Category"
            }}
          </h4>
          <div class="formGroup">
            <label>Category Name</label>
            <input
              type="text"
              v-model="categoryNameInput"
              placeholder="e.g. Technology, World, Markets"
              required
            />
          </div>
          <div class="categoryFormActions">
            <button type="submit" class="adminSubmitBtn">
              {{
                editingCategoryId !== null ? "Update Category" : "Add Category"
              }}
            </button>
            <template v-if="editingCategoryId !== null">
              <button
                type="button"
                @click="handleCancelCategoryEdit"
                class="cancelEditBtn"
              >
                Cancel
              </button>
            </template>
          </div>
        </form>
        <div class="categoryListCard">
          <h4>Active Categories</h4>
          <ul class="categoryList">
            <li v-for="cat in categories" :key="cat.id" class="categoryItem">
              <span>{{ cat.name }}</span>
              <div class="categoryItemActions">
                <button
                  @click="() => handleEditCategoryClick(cat)"
                  class="editItemBtn"
                >
                  Edit
                </button>
                <button
                  @click="() => handleDeleteCategory(cat.id)"
                  class="deleteItemBtn"
                >
                  Delete
                </button>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped src="./AdminPage.css"></style>
