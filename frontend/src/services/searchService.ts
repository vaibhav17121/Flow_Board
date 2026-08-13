import { api } from "@/services/api";

export interface SearchResults {
  boards: { id: string; name: string; workspace_id: string; workspace_name: string }[];
  cards: { id: string; title: string; board_id: string; board_name: string; list_name: string }[];
  members: { id: string; name: string; email: string; avatar_color: string }[];
  comments: { id: string; body: string; card_id: string; card_title: string; board_id: string; author_name: string }[];
}

export const searchService = {
  search: (q: string) => api.get<SearchResults>("/search", { params: { q } }).then((r) => r.data),
};
