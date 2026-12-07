export interface SkateparkComment {
  commentsID: string
  content: string
  Created_at: string
  Display_name: string | null
}

export interface CommentInput {
  skateparkID: string
  content: string
}