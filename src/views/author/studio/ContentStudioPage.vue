<script setup lang="ts">

import { useRouter, useRoute } from "vue-router";
import { ref, computed, watch, onUnmounted } from "vue";
const route = useRoute();
import { useEditor, EditorContent } from "@tiptap/vue-3";

import StarterKit from "@tiptap/starter-kit";

import Image from "@tiptap/extension-image";

import LinkExtension from "@tiptap/extension-link";

import { api } from "../../../services/api";

interface Category {
    id: number;
    name: string;
}



const router = useRouter();

const editId = computed(() => String(route.query.id ?? ""));

const categories = ref<Category[]>([]);

const title = ref("");

const categoryId = ref<number | "">("");

const coverImageFile = ref<File | null>(null);

const coverImagePreview = ref("");

const loading = ref(false);

const fetching = ref(false);

const statusMessage = ref<{ text: string; isError: boolean } | null>(null);

const inlineImageInputRef = ref<HTMLInputElement | null>(null);


const showNotification = (text: string, isError = false) => {
    statusMessage.value = { text, isError };
    setTimeout(() => {
        statusMessage.value = null;
    }, 5000);
};


const editor = useEditor({
    extensions: [
        StarterKit.configure({ link: false }),
        Image.configure({
            HTMLAttributes: {
                class: "inline-article-image",
            },
        }),
        LinkExtension.configure({ openOnClick: false }),
    ],
    content: "<p>Start writing your story here...</p>",
});



watch(coverImagePreview, (_next, previous) => {
    if (previous.startsWith("blob:")) URL.revokeObjectURL(previous);
});
onUnmounted(() => {
    if (coverImagePreview.value.startsWith("blob:"))
        URL.revokeObjectURL(coverImagePreview.value);
});



watch(
    [editId, editor],
    () => {
        if (!editor.value) return;
        if (!api.isAuthenticated()) {
            router.push("/login");
            return;
        }

        api
            .getAllCategories()
            .then((res) => (categories.value = res.data || res || []))
            .catch((err) => console.error("Failed to load categories", err));

        if (editId.value) {
            fetching.value = true;
            api
                .getMyArticles()
                .then((res) => {
                    const list = res.data || res || [];
                    const current = list.find(
                        (a: any) => a.id.toString() === editId.value,
                    );
                    if (current) {
                        title.value = current.title;
                        categoryId.value = current.categoryId || "";
                        coverImagePreview.value = current.coverImageUrl || "";
                        if (editor.value && current.content) {
                            editor.value.commands.setContent(current.content);
                        }
                    }
                })
                .catch((err) =>
                    console.error("Failed to load article for editing", err),
                )
                .finally(() => (fetching.value = false));
        }
    },
    { immediate: true },
);

const handleInlineImageUpload = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file || !editor.value) return;

    try {
        showNotification("Optimizing image for web...");

        // Resize and compress image client-side before upload
        const optimizedFile = await resizeImage(file, 1200, 1200, 0.8);

        const res = await api.uploadInlineImage(optimizedFile);
        const imageUrl = res.data?.url || res.url;

        if (imageUrl) {
            editor.value
                .chain()
                .focus()
                .setImage({ src: encodeURI(imageUrl) })
                .run();
            showNotification("Inline image inserted successfully.");
        }
    } catch (err: any) {
        showNotification(err.message || "Failed to upload inline image.", true);
    } finally {
        // Allow selecting the same file again if needed
        (e.target as HTMLInputElement).value = "";
    }
};


const resizeImage = (
    file: File,
    maxWidth = 1200,
    maxHeight = 1200,
    quality = 0.8,
): Promise<File> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new window.Image();
            img.src = event.target?.result as string;
            img.onload = () => {
                let width = img.width;
                let height = img.height;

                // Scale down dimensions while keeping aspect ratio
                if (width > height) {
                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = Math.round((width * maxHeight) / height);
                        height = maxHeight;
                    }
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");

                if (!ctx) {
                    resolve(file);
                    return;
                }

                ctx.drawImage(img, 0, 0, width, height);

                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            resolve(file);
                            return;
                        }
                        const resizedFile = new File([blob], file.name, {
                            type: file.type || "image/jpeg",
                            lastModified: Date.now(),
                        });
                        resolve(resizedFile);
                    },
                    file.type || "image/jpeg",
                    quality,
                );
            };
            img.onerror = (error) => reject(error);
        };
        reader.onerror = (error) => reject(error);
    });
};





const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!title.value.trim() || !categoryId.value || !editor.value) {
        showNotification(
            "Please fill in the title, select a category, and write content.",
            true,
        );
        return;
    }

    loading.value = true;
    const htmlContent = editor.value.getHTML();

    const formData = new FormData();
    formData.append("title", title.value);
    formData.append("content", htmlContent);
    formData.append("categoryId", categoryId.value.toString());
    if (coverImageFile.value) {
        formData.append("coverImage", coverImageFile.value);
    }

    try {
        if (editId.value) {
            await api.updateArticle(Number(editId.value), formData);
            showNotification("Article updated successfully!");
        } else {
            await api.createArticle(formData);
            showNotification("Article submitted successfully for editorial review!");
        }
        setTimeout(() => {
            router.push("/author");
        }, 1500);
    } catch (err: any) {
        showNotification(err.message || "Failed to save article.", true);
    } finally {
        loading.value = false;
    }
};


const handleCoverImageChange = (event: Event) => {
    const selected = (event.target as HTMLInputElement).files?.[0];
    if (!selected) return;
    coverImageFile.value = selected;
    coverImagePreview.value = URL.createObjectURL(selected);
};

</script>




<template>
    <div v-if="fetching" class="editorLoading">Loading article editor...</div>
    <div v-else class="editorContainer">
        <div class="editorHeader">
            <h1>{{ editId ? "Edit Article" : "Write New Article" }}</h1>
        </div>
        <template v-if="statusMessage">
            <div :class="`notificationBanner ${statusMessage.isError ? 'errorBanner' : 'successBanner'}`">
                {{ statusMessage.text }}
            </div>
        </template>
        <form @submit="handleSubmit" class="editorForm">
            <div class="formGroup">
                <label>Article Title</label>
                <input type="text" v-model="title" placeholder="Enter a compelling headline..." required />
            </div>
            <div class="formGroup">
                <label>Category</label>
                <select v-model="categoryId" required>
                    <option value="">Select Category</option>
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                        {{ cat.name }}
                    </option>
                </select>
            </div>
            <div class="formGroup">
                <label>Cover Image (Main Banner)</label>
                <template v-if="coverImagePreview">
                    <div class="coverPreview" :style="{
                        display: 'inline-block',
                        marginBottom: '8px',
                        padding: '4px',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                    }">
                        <img :src="coverImagePreview.startsWith('blob:')
                            ? coverImagePreview
                            : encodeURI(coverImagePreview)
                            " alt="Cover Preview" :style="{
                width: '180px',
                height: '110px',
                objectFit: 'cover',
                borderRadius: '4px',
                display: 'block',
            }" />
                    </div>
                </template>
                <input type="file" accept="image/*" @change="handleCoverImageChange" />
            </div>
            <div class="formGroup">
                <div class="editorToolbarLabelRow">
                    <label>Article Content (Insert text and images anywhere)</label>
                    <button type="button" class="insertImageBtn" @click="() => inlineImageInputRef?.click()">
                        📷 Insert Image in Middle
                    </button>
                    <input type="file" ref="inlineImageInputRef" @change="handleInlineImageUpload" accept="image/*"
                        :style="{ display: 'none' }" />
                </div>
                <template v-if="editor">
                    <div class="tiptapToolbar">
                        <button type="button" @click="() => editor?.chain().focus().toggleBold().run()"
                            :class="editor.isActive('bold') ? 'is-active' : ''">
                            <b>B</b>
                        </button>
                        <button type="button" @click="() => editor?.chain().focus().toggleItalic().run()"
                            :class="editor.isActive('italic') ? 'is-active' : ''">
                            <i>I</i>
                        </button>
                        <button type="button" @click="
                            () => editor?.chain().focus().toggleHeading({ level: 2 }).run()
                        " :class="editor.isActive('heading', { level: 2 }) ? 'is-active' : ''
                ">
                            H2
                        </button>
                        <button type="button" @click="() => editor?.chain().focus().toggleBulletList().run()"
                            :class="editor.isActive('bulletList') ? 'is-active' : ''">
                            Bullet List
                        </button>
                        <button type="button" @click="() => editor?.chain().focus().toggleBlockquote().run()"
                            :class="editor.isActive('blockquote') ? 'is-active' : ''">
                            Quote
                        </button>
                    </div>
                </template>
                <div class="editorContentArea">
                    <EditorContent :editor="editor" />
                </div>
            </div>
            <div class="formFooterActions">
                <button type="submit" class="publishActionBtn" :disabled="loading">
                    <template v-if="loading">{{ "Saving Story..." }}</template>
                    <template v-else>
                        {{ editId ? "Update Article" : "Submit for Editorial Review" }}
                    </template>
                </button>
            </div>
        </form>
    </div>
</template>

<style scoped src="./ContentStudioPage.css"></style>
