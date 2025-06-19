import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Star, 
  ThumbsUp, 
  MessageCircle, 
  Award,
  TrendingUp,
  Users,
  Clock,
  Heart
} from 'lucide-react';

interface Review {
  id: number;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title: string;
  content: string;
  tags: string[];
  helpfulCount: number;
  createdAt: string;
  isHelpful?: boolean;
}

interface CourseRatingSystemProps {
  courseId: number;
  averageRating: number;
  totalReviews: number;
  reviews: Review[];
  userCanReview: boolean;
  onSubmitReview: (review: { rating: number; title: string; content: string; tags: string[] }) => void;
  onMarkHelpful: (reviewId: number) => void;
}

const CourseRatingSystem: React.FC<CourseRatingSystemProps> = ({
  courseId,
  averageRating,
  totalReviews,
  reviews,
  userCanReview,
  onSubmitReview,
  onMarkHelpful
}) => {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: '',
    content: '',
    tags: [] as string[]
  });

  const reviewTags = [
    { id: 'zabawne', label: 'Zabawne', color: 'bg-yellow-100 text-yellow-800' },
    { id: 'trudne', label: 'Trudne', color: 'bg-red-100 text-red-800' },
    { id: 'dobrze-wyjasniione', label: 'Dobrze wyjaśnione', color: 'bg-green-100 text-green-800' },
    { id: 'praktyczne', label: 'Praktyczne', color: 'bg-blue-100 text-blue-800' },
    { id: 'inspirujace', label: 'Inspirujące', color: 'bg-purple-100 text-purple-800' },
    { id: 'kompletne', label: 'Kompletne', color: 'bg-indigo-100 text-indigo-800' },
    { id: 'aktualne', label: 'Aktualne', color: 'bg-teal-100 text-teal-800' },
    { id: 'dla-poczatkujacych', label: 'Dla początkujących', color: 'bg-orange-100 text-orange-800' }
  ];

  const renderStars = (rating: number, interactive: boolean = false, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClasses = {
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6'
    };

    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClasses[size]} ${
              star <= rating 
                ? 'text-yellow-400 fill-yellow-400' 
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={interactive ? () => setNewReview({...newReview, rating: star}) : undefined}
          />
        ))}
      </div>
    );
  };

  const toggleTag = (tagId: string) => {
    const currentTags = newReview.tags;
    const newTags = currentTags.includes(tagId)
      ? currentTags.filter(t => t !== tagId)
      : [...currentTags, tagId];
    setNewReview({...newReview, tags: newTags});
  };

  const handleSubmitReview = () => {
    if (newReview.title.trim() && newReview.content.trim()) {
      onSubmitReview(newReview);
      setNewReview({ rating: 5, title: '', content: '', tags: [] });
      setShowReviewForm(false);
    }
  };

  const getRatingDistribution = () => {
    const distribution = [0, 0, 0, 0, 0];
    reviews.forEach(review => {
      if (review.rating >= 1 && review.rating <= 5) {
        distribution[review.rating - 1]++;
      }
    });
    return distribution.reverse();
  };

  const ratingDistribution = getRatingDistribution();

  return (
    <div className="space-y-6">
      {/* Overall Rating Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Star className="h-5 w-5 text-yellow-400" />
            <span>Oceny i recenzje</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Rating Summary */}
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 mb-2">
                {averageRating.toFixed(1)}
              </div>
              {renderStars(Math.round(averageRating), false, 'lg')}
              <div className="text-sm text-gray-600 mt-2">
                {totalReviews} {totalReviews === 1 ? 'recenzja' : 'recenzji'}
              </div>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((rating, index) => (
                <div key={rating} className="flex items-center space-x-2">
                  <span className="text-sm w-3">{rating}</span>
                  <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full"
                      style={{
                        width: `${totalReviews > 0 ? (ratingDistribution[index] / totalReviews) * 100 : 0}%`
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-8">
                    {ratingDistribution[index]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Popular Tags */}
          <div className="mt-6">
            <h4 className="text-sm font-medium mb-3">Najczęstsze tagi</h4>
            <div className="flex flex-wrap gap-2">
              {reviewTags.slice(0, 4).map(tag => {
                const count = reviews.reduce((acc, review) => 
                  acc + (review.tags.includes(tag.id) ? 1 : 0), 0
                );
                return count > 0 ? (
                  <Badge key={tag.id} variant="outline" className={tag.color}>
                    {tag.label} ({count})
                  </Badge>
                ) : null;
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Review Form */}
      {userCanReview && (
        <Card>
          <CardHeader>
            <CardTitle>Twoja recenzja</CardTitle>
          </CardHeader>
          <CardContent>
            {!showReviewForm ? (
              <Button onClick={() => setShowReviewForm(true)} className="w-full">
                Napisz recenzję
              </Button>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Ocena</label>
                  {renderStars(newReview.rating, true, 'lg')}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Tytuł recenzji</label>
                  <Input
                    value={newReview.title}
                    onChange={(e) => setNewReview({...newReview, title: e.target.value})}
                    placeholder="Podsumuj swoją opinię w kilku słowach"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Szczegóły</label>
                  <Textarea
                    value={newReview.content}
                    onChange={(e) => setNewReview({...newReview, content: e.target.value})}
                    placeholder="Podziel się swoimi przemyśleniami o tym kursie"
                    className="min-h-[100px]"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Tagi</label>
                  <div className="flex flex-wrap gap-2">
                    {reviewTags.map(tag => (
                      <Badge
                        key={tag.id}
                        variant={newReview.tags.includes(tag.id) ? "default" : "outline"}
                        className={`cursor-pointer ${newReview.tags.includes(tag.id) ? tag.color : ''}`}
                        onClick={() => toggleTag(tag.id)}
                      >
                        {tag.label}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button onClick={handleSubmitReview}>Opublikuj recenzję</Button>
                  <Button variant="outline" onClick={() => setShowReviewForm(false)}>
                    Anuluj
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Wszystkie recenzje</h3>
        {reviews.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <MessageCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">Brak recenzji. Bądź pierwszy!</p>
            </CardContent>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="pt-6">
                <div className="flex items-start space-x-4">
                  <Avatar>
                    <AvatarImage src={review.userAvatar} />
                    <AvatarFallback>{review.userName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-medium">{review.userName}</h4>
                        <p className="text-sm text-gray-600">{review.createdAt}</p>
                      </div>
                      {renderStars(review.rating, false, 'sm')}
                    </div>

                    <h5 className="font-medium mb-2">{review.title}</h5>
                    <p className="text-gray-700 mb-3">{review.content}</p>

                    {review.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {review.tags.map(tagId => {
                          const tag = reviewTags.find(t => t.id === tagId);
                          return tag ? (
                            <Badge key={tagId} variant="outline" className={`text-xs ${tag.color}`}>
                              {tag.label}
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    )}

                    <div className="flex items-center space-x-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onMarkHelpful(review.id)}
                        className={review.isHelpful ? 'text-blue-600' : ''}
                      >
                        <ThumbsUp className="h-4 w-4 mr-1" />
                        Pomocne ({review.helpfulCount})
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default CourseRatingSystem;