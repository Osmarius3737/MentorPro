
import { useState, useEffect, useMemo } from 'react';
import { useToast } from './use-toast';

interface SearchResult {
  id: number;
  title: string;
  description?: string;
  type: 'course' | 'lesson';
  hashtags: string[];
  matchedHashtags: string[];
  authorName?: string;
  courseId?: number;
  courseName?: string;
  thumbnail?: string;
  rating?: number;
  enrollmentCount?: number;
}

export const useGlobalSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [popularHashtags, setPopularHashtags] = useState<string[]>([]);
  
  const { toast } = useToast();

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('recentSearches');
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (err) {
      console.warn('Failed to load recent searches');
    }
  }, []);

  // Fetch popular hashtags
  useEffect(() => {
    const fetchPopularHashtags = async () => {
      try {
        const response = await fetch('/api/search/popular-hashtags');
        if (response.ok) {
          const data = await response.json();
          setPopularHashtags(data);
        }
      } catch (err) {
        console.warn('Failed to fetch popular hashtags');
      }
    };

    fetchPopularHashtags();
  }, []);

  const searchWithDebounce = useMemo(() => {
    const debounce = (func: Function, delay: number) => {
      let timeoutId: NodeJS.Timeout;
      return (...args: any[]) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
      };
    };

    return debounce(async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        setResults([]);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        
        if (!response.ok) {
          throw new Error(`Search failed: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        setResults(data.results || []);
        
        // Save to recent searches
        const updatedRecent = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 10);
        setRecentSearches(updatedRecent);
        localStorage.setItem('recentSearches', JSON.stringify(updatedRecent));
        
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Search failed. Please try again.';
        setError(errorMessage);
        setResults([]);
        
        toast({
          title: "Search Error",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    }, 300);
  }, [recentSearches, toast]);

  useEffect(() => {
    searchWithDebounce(query);
  }, [query, searchWithDebounce]);

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setError(null);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    recentSearches,
    popularHashtags,
    clearSearch,
    clearRecentSearches,
  };
};

export default useGlobalSearch;
