//getall
export interface UserFavoriteSummary {
  id: string;
  userId: string;
  skateparkId: string;
}

//getbyid
export interface UserFavorite {
  id: string;
  userId: string;
  skateparkId: string;
  createdAt?: string;
}

//create
export interface UserFavoriteInput {
  userId: string;
  skateparkId: string;
}