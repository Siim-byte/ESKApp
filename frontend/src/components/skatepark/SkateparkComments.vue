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

////Edit
const editingId = ref<string | null>(null)
const editContent = ref("")
const savingEdit = ref(false)
const editError = ref("")

const trimmedEditContent = computed(() => editContent.value.trim())
const canSaveEdit = computed(() => trimmedEditContent.value.length > 0 && !savingEdit.value)

//delete
const deletingId = ref<string | null>(null)
const deleteError = ref("")

//admin
const isAdmin = computed(() => currentUser.value?.Role === "admin")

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

function isOwnComment(comment: SkateparkComment): boolean {
  return currentUser.value !== null && String(comment.UserID) === currentUser.value.id
}

function isEdited(comment: SkateparkComment): boolean {
  return new Date(comment.Updated_at).getTime() - new Date(comment.Created_at).getTime() > 1000
}

function startEdit(comment: SkateparkComment) {
  editingId.value = comment.commentsID
  editContent.value = comment.content
  editError.value = ""
}

function cancelEdit() {
  editingId.value = null
  editError.value = ""
}

async function saveEdit(comment: SkateparkComment) {
  if (!canSaveEdit.value) return
  savingEdit.value = true
  editError.value = ""
  try {
    const updated = await commentsServices.update(comment.commentsID, trimmedEditContent.value)
    comment.content = updated.content
    comment.Updated_at = updated.Updated_at
    editingId.value = null
  } catch (err) {
    editError.value = "Cannot save changes."
    console.error(err)
  } finally {
    savingEdit.value = false
  }
}

async function deleteComment(comment: SkateparkComment) {
  if (deletingId.value !== null) return
  if (!confirm("Delete this comment?")) return

  deletingId.value = comment.commentsID
  deleteError.value = ""
  try {
    await commentsServices.remove(comment.commentsID)
    comments.value = comments.value.filter((c) => c.commentsID !== comment.commentsID)
  } catch (err) {
    deleteError.value = "Cannot delete comment."
    console.error(err)
  } finally {
    deletingId.value = null
  }
}
async function hardDeleteComment(comment: SkateparkComment) {
  if (deletingId.value !== null) return
  if (!confirm("Permanently delete this comment? This cannot be undone.")) return

  deletingId.value = comment.commentsID
  deleteError.value = ""
  try {
    await commentsServices.hardDelete(comment.commentsID)
    comments.value = comments.value.filter((c) => c.commentsID !== comment.commentsID)
  } catch (err) {
    deleteError.value = "Cannot permanently delete comment."
    console.error(err)
  } finally {
    deletingId.value = null
  }
}


</script> 

<template>
  <section style="background-color: lightgray; padding: 2px; padding-left: 12px; margin: 5px; border-radius: 5px; padding-bottom: 5px; margin-bottom: 10px;">
    <h3>Comments</h3>

    <p v-if="loading">Loading comments...</p>
    <p v-else-if="error">{{ error }}</p>
    <p v-else-if="comments.length === 0">No comments yet.</p>
    <ul v-else>
        <li style="background-color: aliceblue; padding-left: 5px; border-radius: 5px; padding-bottom: 1px ; margin-right: 10px; overflow-wrap: break-word; margin-bottom: 3px;" v-for="comment in comments"
        :key="comment.commentsID"
        :style="comment.Is_hidden
        ? 'opacity: 0.6' : undefined">

        <strong>{{ comment.Display_name ?? "Unknown user" }}</strong>
        <small> {{ formatDate(comment.Created_at) }}<template v-if="isEdited(comment)"> (edited)</template></small>
          <small v-if="comment.Is_hidden"> [hidden]</small>

        <form v-if="editingId === comment.commentsID" @submit.prevent="saveEdit(comment)">
            <textarea v-model="editContent" :maxlength="MAX_COMMENT_LENGTH" rows="2" />
            <small>{{ editContent.length }}/{{ MAX_COMMENT_LENGTH }}</small>
            <button type="submit" :disabled="!canSaveEdit">Save</button>
            <button type="button" @click="cancelEdit">Cancel</button>
            <p v-if="editError">{{ editError }}</p>
        </form>
        <template v-else>
        <p style="white-space: pre-wrap">{{ comment.content }}</p>
        <template v-if="isOwnComment(comment) && !comment.Is_hidden">
                <button type="button" @click="startEdit(comment)">Edit</button>
                <button type="button" :disabled="deletingId === comment.commentsID" @click="deleteComment(comment)">Delete</button>
            </template>
            <button v-if="isAdmin" type="button" style="background-color: red;" :disabled="deletingId === comment.commentsID" @click="hardDeleteComment(comment)">Delete permanently</button>   
        </template>
        </li>
    </ul>

    <p v-if="deleteError">{{ deleteError }}</p>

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

