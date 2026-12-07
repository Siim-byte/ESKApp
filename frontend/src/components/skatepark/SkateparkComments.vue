<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { commentsServices, MAX_COMMENT_LENGTH } from "@/services/commentsServices"
import { currentUser } from "@/services/authenticationsServices"
import type { SkateparkComment } from "@/types/Comment"

const props = defineProps<{ skateparkId: string }>()

const comments = ref<SkateparkComment[]>([])
const newContent = ref("")
const loading = ref(false)
const submitting = ref(false)
const error = ref("")
const submitError = ref("")

// Single switch for the guest-restriction sprint
const canComment = computed(() => currentUser.value !== null)
const trimmedContent = computed(() => newContent.value.trim())
const canSubmit = computed(() => trimmedContent.value.length > 0 && !submitting.value)

async function loadComments(id: string) {
  loading.value = true
  error.value = ""
  try {
    const loaded = await commentsServices.getBySkatepark(id)
    if (id === props.skateparkId) comments.value = loaded
  } catch (err) {
    error.value = "Cannot load comments."
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function submitComment() {
  if (!canSubmit.value) return
  submitting.value = true
  submitError.value = ""
  try {
    await commentsServices.create({
      skateparkID: props.skateparkId,
      content: trimmedContent.value,
    })
    newContent.value = ""
    await loadComments(props.skateparkId)
  } catch (err) {
    submitError.value = "Cannot post comment."
    console.error(err)
  } finally {
    submitting.value = false
  }
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString()
}

watch(() => props.skateparkId, loadComments, { immediate: true })
</script>

<template>
  <section>
    <h3>Comments</h3>

    <p v-if="loading">Loading comments...</p>
    <p v-else-if="error">{{ error }}</p>
    <p v-else-if="comments.length === 0">No comments yet.</p>
    <ul v-else>
      <li v-for="comment in comments" :key="comment.commentsID">
        <strong >{{ comment.Display_name ?? "Unknown user" }} </strong>

        <small> - {{ formatDate(comment.Created_at) }}</small>
        <p style="white-space: pre-wrap">{{ comment.content }}</p>
      </li>
    </ul>

    <form v-if="canComment" @submit.prevent="submitComment">
      <textarea
        v-model="newContent"
        :maxlength="MAX_COMMENT_LENGTH"
        rows="3"
        placeholder="Write a comment"
      />
      <small>{{ newContent.length }}/{{ MAX_COMMENT_LENGTH }}</small>
    <p></p>
      <button type="submit" :disabled="!canSubmit">Post comment</button>
      <p v-if="submitError">{{ submitError }}</p>
    </form>
    <p v-else>Log in to comment.</p>
  </section>
</template>