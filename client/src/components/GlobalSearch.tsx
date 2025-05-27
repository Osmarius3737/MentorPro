
import { useState } from 'react';
import { useLocation } from 'wouter';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useGlobalSearch } from '@/hooks/useGlobalSearch';
import { 
  Search, 
  Hash, 
  BookOpen, 
  PlayCircle, 
  Clock, 
  Star,
  Users,
  X,
  TrendingUp,
  History
} from 'lucide-react';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

const GlobalSearch = ({ isOpen, onClose }: GlobalSearchProps) => {
  const [, setLocation] = useLocation();
  const {
    query,
    setQuery,
    results,
    isLoading,
    error,
    recentSearches,
    popularHashtags,
    clearRecentSearches,
  } = useGlobalSearch();

  const handleResultClick = (result: any) => {
    if (result.type === 'course') {
      setLocation(`/courses/${result.id}`);
    } else {
      setLocation(`/courses/${result.courseId}/lessons/${result.id}`);
    }
    onClose();
  };

  const handleHashtagClick = (hashtag: string) => {
    setQuery(`#${hashtag}`);
  };

  const SearchResultSkeleton = () => (
    <div className="p-4 space-y-2">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <div className="flex gap-2">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-5 w-20" />
      </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Courses & Lessons
          </DialogTitle>
        </DialogHeader>

        <div className="px-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, lessons, or use #hashtags..."
              className="pl-10 pr-10"
              autoFocus
            />
            {query && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                onClick={() => setQuery('')}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>

          {error && (
            <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-hidden">
          {!query.trim() ? (
            <div className="p-6 space-y-6">
              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                      <History className="h-4 w-4" />
                      Recent Searches
                    </h3>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={clearRecentSearches}
                      className="text-xs"
                    >
                      Clear
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.slice(0, 6).map((search, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="cursor-pointer hover:bg-secondary"
                        onClick={() => setQuery(search)}
                      >
                        {search}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Hashtags */}
              {popularHashtags.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Popular Hashtags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {popularHashtags.slice(0, 15).map((hashtag, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                        onClick={() => handleHashtagClick(hashtag)}
                      >
                        <Hash className="h-3 w-3 mr-1" />
                        {hashtag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-y-auto max-h-96">
              {isLoading ? (
                <div className="p-4 space-y-4">
                  {Array(5).fill(0).map((_, i) => (
                    <SearchResultSkeleton key={i} />
                  ))}
                </div>
              ) : results.length === 0 && query.trim() ? (
                <div className="p-6 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                    <Search className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">No results found</h3>
                  <p className="text-muted-foreground text-sm">
                    Try different keywords or browse by hashtags
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {results.map((result, index) => (
                    <Card
                      key={`${result.type}-${result.id}`}
                      className="border-0 rounded-none cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => handleResultClick(result)}
                    >
                      <div className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            {result.type === 'course' ? (
                              <BookOpen className="h-5 w-5 text-primary" />
                            ) : (
                              <PlayCircle className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium truncate">{result.title}</h4>
                              <Badge variant="outline" className="text-xs">
                                {result.type}
                              </Badge>
                            </div>
                            
                            {result.description && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                                {result.description}
                              </p>
                            )}
                            
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              {result.type === 'course' && (
                                <>
                                  {result.authorName && (
                                    <span>By {result.authorName}</span>
                                  )}
                                  {result.rating > 0 && (
                                    <div className="flex items-center gap-1">
                                      <Star className="h-3 w-3 fill-current text-yellow-400" />
                                      <span>{result.rating.toFixed(1)}</span>
                                    </div>
                                  )}
                                  {result.enrollmentCount > 0 && (
                                    <div className="flex items-center gap-1">
                                      <Users className="h-3 w-3" />
                                      <span>{result.enrollmentCount} enrolled</span>
                                    </div>
                                  )}
                                </>
                              )}
                              
                              {result.type === 'lesson' && result.courseName && (
                                <span>From: {result.courseName}</span>
                              )}
                            </div>
                            
                            {result.hashtags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {result.hashtags.slice(0, 3).map((hashtag, tagIndex) => (
                                  <Badge
                                    key={tagIndex}
                                    variant={result.matchedHashtags.includes(hashtag) ? "default" : "outline"}
                                    className="text-xs"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleHashtagClick(hashtag);
                                    }}
                                  >
                                    <Hash className="h-2.5 w-2.5 mr-1" />
                                    {hashtag}
                                  </Badge>
                                ))}
                                {result.hashtags.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{result.hashtags.length - 3} more
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GlobalSearch;
