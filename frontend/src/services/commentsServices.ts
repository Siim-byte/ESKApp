import { apiFetch } from "@/api/client"
import type { CommentInput, SkateparkComment } from "@/types/Comment"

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
}