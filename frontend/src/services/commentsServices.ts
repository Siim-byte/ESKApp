import { apiFetch } from "@/api/client"
import type { CommentInput, CommentUpdateResult, SkateparkComment } from "@/types/Comment"

export const MAX_COMMENT_LENGTH = 1000

export const commentsServices = {
  getBySkatepark(skateparkId: string): Promise<SkateparkComment[]> {
    return apiFetch<SkateparkComment[]>(`/usercomments/skatepark/${encodeURIComponent(skateparkId)}`)
  },
  create(input: CommentInput): Promise<void> {
    return apiFetch<void>("/usercomments", {
      method: "POST",
      body: JSON.stringify(input),
    })
  },
  update(id: string, content: string): Promise<CommentUpdateResult> {
  return apiFetch<CommentUpdateResult>(`/usercomments/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ content }),
  })
},
    remove(id: string): Promise<void> {
  return apiFetch<void>(`/usercomments/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
    },
    hardDelete(id: string): Promise<void> {
        return apiFetch<void>(`/usercomments/${encodeURIComponent(id)}/permanent`, {
            method: "DELETE",
        })
    },
}
