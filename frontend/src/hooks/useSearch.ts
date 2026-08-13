import { useQuery } from "@tanstack/react-query";
import { searchService } from "@/services/searchService";
import { useDebounce } from "@/hooks/useDebounce";

export function useSearch(query: string) {
  const debounced = useDebounce(query, 250);
  return useQuery({
    queryKey: ["search", debounced],
    queryFn: () => searchService.search(debounced),
    enabled: debounced.trim().length >= 2,
  });
}
