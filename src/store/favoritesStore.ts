import { create } from "zustand";

interface FavoritesState {
  favoriteIds: string[];
  toggleFavorite: (fieldId: string) => void;
  isFavorite: (fieldId: string) => boolean;
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  favoriteIds: [],
  toggleFavorite: (fieldId) =>
    set((state) => ({
      favoriteIds: state.favoriteIds.includes(fieldId)
        ? state.favoriteIds.filter((id) => id !== fieldId)
        : [...state.favoriteIds, fieldId],
    })),
  isFavorite: (fieldId) => get().favoriteIds.includes(fieldId),
}));
