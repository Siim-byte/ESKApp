import { apiFetch } from "@/api/client"
import type { UserFavorite, UserFavoriteSummary, UserFavoriteInput } from "../types/UserFavorite"

export const userFavoritesServices = {
  getAll(): Promise<UserFavoriteSummary[]> {
    return apiFetch<UserFavoriteSummary[]>("/user-favorites")
  },
  getById(id: string): Promise<UserFavorite> {
    return apiFetch<UserFavorite>(`/user-favorites/${id}`)
  },
  create(favorite: UserFavoriteInput): Promise<void> {
    return apiFetch<void>("/user-favorites", {
      method: "POST",
      body: JSON.stringify(favorite),
    })
  },
  delete(id: string): Promise<void> {
    return apiFetch<void>(`/user-favorites/${id}`, {
      method: "DELETE",
    })
  },
}