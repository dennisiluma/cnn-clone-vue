import Cookies from "js-cookie";


const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8088/api";



class ApiService {

    private async request(endpoint: string, options: RequestInit = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(options.headers || {}),
      },
    });

    let result;
    try {
      result = await response.json();
    } catch {
      result = {};
    }

    if (!response.ok) {
      throw new Error(
        result.message || "An error occurred while connecting to the server.",
      );
    }
    return result;
  }




  // ==================== 1. AUTHENTICATION ====================
  async register(data: { username: string; email: string; password: string }) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async login(data: { emailOrUsername: string; password: string }) {
    const res = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });

    if (res.data) {
      // 1. Save token in a secure cookie (expires in 7 days)
      if (res.data.token) {
        Cookies.set("token", res.data.token, {
          expires: 7,
          secure: import.meta.env.PROD,
          sameSite: "strict",
        });
      }

      // 2. Extract user object where roles, email, and username live
      const user = res.data.user || res.data;

      if (user.roles) {
        Cookies.set("user_roles", JSON.stringify(user.roles), { expires: 7 });
      } else if (user.role) {
        Cookies.set("user_roles", JSON.stringify([user.role]), { expires: 7 });
      }

      if (user.username) {
        Cookies.set("username", user.username, { expires: 7 });
      }

      // Dispatch custom event for Navbar state updates
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("auth-change"));
      }
    }
    return res;
  }

  async forgotPassword(email: string) {
    return this.request("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(data: { code: string; newPassword: string }) {
    return this.request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  logout() {
    Cookies.remove("token");
    Cookies.remove("user_roles");
    Cookies.remove("username");

    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth-change"));
    }
  }

  getCurrentUserRoles(): string[] {
    try {
      const roles = Cookies.get("user_roles");
      return roles ? JSON.parse(roles) : [];
    } catch {
      return [];
    }
  }

  isAuthenticated(): boolean {
    return !!Cookies.get("token");
  }

  isAdmin(): boolean {
    const roles = this.getCurrentUserRoles();
    return roles.includes("ADMIN");
  }

  isAuthor(): boolean {
    const roles = this.getCurrentUserRoles();
    return roles.includes("AUTHOR") || roles.includes("ADMIN");
  }

  // ==================== Helper for Authorization Header ====================
  private getAuthHeader(): Record<string, string> {
    const token = Cookies.get("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }


  // ==================== 2. ARTICLES ====================
  async getPublishedArticles(
    category?: string,
    keyword?: string,
    page = 0,
    size = 10,
  ) {
    const params = new URLSearchParams();
    if (category) params.append("category", category);
    if (keyword) params.append("keyword", keyword);
    params.append("page", page.toString());
    params.append("size", size.toString());

    return this.request(`/articles?${params.toString()}`);
  }

  async getArticleBySlug(slug: string) {
    return this.request(`/articles/slug/${slug}`);
  }

  async createArticle(formData: FormData) {
    return this.request("/articles", {
      method: "POST",
      headers: this.getAuthHeader(),
      body: formData,
    });
  }

  async updateArticle(id: number, formData: FormData) {
    return this.request(`/articles/${id}`, {
      method: "PUT",
      headers: this.getAuthHeader(),
      body: formData,
    });
  }

  async deleteArticle(id: number) {
    return this.request(`/articles/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeader(),
    });
  }

  async approveArticle(id: number) {
    return this.request(`/articles/approve/${id}`, {
      method: "PUT",
      headers: this.getAuthHeader(),
    });
  }

  async uploadInlineImage(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return this.request("/articles/upload-inline-image", {
      method: "POST",
      headers: this.getAuthHeader(),
      body: formData,
    });
  }

  async getPendingArticles() {
    return this.request("/articles/pending", {
      headers: this.getAuthHeader(),
    });
  }

  async getMyArticles() {
    return this.request("/articles/my-articles", {
      headers: this.getAuthHeader(),
    });
  }

  async previewArticle(id: number) {
    return this.request(`/articles/preview/${id}`, {
      headers: this.getAuthHeader(),
    });
  }

  // ==================== 3. CATEGORIES ====================
  async getAllCategories() {
    return this.request("/categories");
  }

  async createOrUpdateCategory(data: { id?: number; name: string }) {
    return this.request("/categories", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
  }

  async deleteCategory(id: number) {
    return this.request(`/categories/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeader(),
    });
  }

  // ==================== 4. SUBSCRIPTIONS ====================
  async subscribe(email: string) {
    return this.request("/subscriptions/subscribe", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  async unsubscribe(email: string) {
    return this.request(
      `/subscriptions/unsubscribe?email=${encodeURIComponent(email)}`,
      {
        method: "POST",
      },
    );
  }

  // ==================== 5. COMMENTS ====================
  async getComments(articleId: number) {
    return this.request(`/comments/${articleId}`);
  }

  async addComment(articleId: number, content: string) {
    return this.request(`/comments/${articleId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify({ content }),
    });
  }

  async deleteComment(articleId: number, commentId: number) {
    return this.request(`/comments/${articleId}/${commentId}`, {
      method: "DELETE",
      headers: this.getAuthHeader(),
    });
  }

  // ==================== 6. USERS & PROFILE ====================
  async uploadProfilePicture(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return this.request("/users/profile-picture", {
      method: "POST",
      headers: this.getAuthHeader(),
      body: formData,
    });
  }

  async getMyProfile() {
    return this.request("/users/profile", {
      headers: this.getAuthHeader(),
    });
  }

  async changePassword(data: { oldPassword: string; newPassword: string }) {
    return this.request("/users/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
  }

  // ==================== 7. ADMIN MANAGEMENT ====================
  async addRoleToUser(identifier: string, role: string) {
    const params = new URLSearchParams();
    params.append("identifier", identifier);
    params.append("role", role);

    return this.request(`/admin/users/roles?${params.toString()}`, {
      method: "POST",
      headers: this.getAuthHeader(),
    });
  }

  async removeRoleFromUser(identifier: string, role: string) {
    const params = new URLSearchParams();
    params.append("identifier", identifier);
    params.append("role", role);

    return this.request(`/admin/users/roles?${params.toString()}`, {
      method: "DELETE",
      headers: this.getAuthHeader(),
    });
  }

  async getAllUsers(role?: string) {
    const query = role ? `?role=${role}` : "";
    return this.request(`/admin/users/users${query}`, {
      headers: this.getAuthHeader(),
    });
  }

  async getAllSubscribers() {
    return this.request("/subscriptions/admin/all", {
      headers: this.getAuthHeader(),
    });
  }

  async adminUnsubscribe(email: string) {
    return this.request(
      `/subscriptions/unsubscribe?email=${encodeURIComponent(email)}`,
      {
        method: "POST",
        headers: this.getAuthHeader(),
      },
    );
  }

  // ==================== 8. ANALYTICS ====================
  async getPlatformStats() {
    return this.request("/admin/analytics", {
      headers: this.getAuthHeader(),
    });
  }

  // ==================== 9. NOTIFICATIONS ====================
  async getNotifications() {
    return this.request("/notifications", {
      headers: this.getAuthHeader(),
    });
  }

  async getUnreadNotificationCount(): Promise<number> {
    try {
      const res = await this.request("/notifications/unread-count", {
        headers: this.getAuthHeader(),
      });
      // Handle response whether returned raw or wrapped in ApiResponse
      return typeof res === "number" ? res : (res.data ?? 0);
    } catch {
      return 0;
    }
  }

  async markNotificationAsRead(id: number) {
    return this.request(`/notifications/${id}/read`, {
      method: "PATCH",
      headers: this.getAuthHeader(),
    });
  }
}

export const api = new ApiService();
