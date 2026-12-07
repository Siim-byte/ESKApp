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

export interface SkateparkComment {
  commentsID: string
  UserID: number
  content: string
  Created_at: string
  Updated_at: string
  Display_name: string | null
  Is_hidden: boolean
}

export interface CommentUpdateResult {
  commentsID: string
  content: string
  Updated_at: string
}
