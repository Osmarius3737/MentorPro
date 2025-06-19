import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Trophy, 
  Medal, 
  Crown, 
  TrendingUp, 
  Star,
  Users,
  BookOpen,
  Award,
  Calendar,
  Flame
} from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  userAvatar?: string;
  score: number;
  change: number; // position change from last period
  coursesCreated?: number;
  studentsEnrolled?: number;
  averageRating?: number;
  badges: string[];
}

interface CommunityLeaderboardProps {
  creatorLeaderboard: LeaderboardEntry[];
  learnerLeaderboard: LeaderboardEntry[];
  weeklyHighlights: {
    topCreator: LeaderboardEntry;
    topLearner: LeaderboardEntry;
    risingStars: LeaderboardEntry[];
  };
  currentUser?: {
    creatorRank?: number;
    learnerRank?: number;
    score: number;
  };
}

const CommunityLeaderboard: React.FC<CommunityLeaderboardProps> = ({
  creatorLeaderboard,
  learnerLeaderboard,
  weeklyHighlights,
  currentUser
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'weekly' | 'monthly' | 'all-time'>('weekly');

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-lg font-bold text-gray-600">#{rank}</span>;
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank <= 3) {
      const colors = ['bg-yellow-100 text-yellow-800', 'bg-gray-100 text-gray-800', 'bg-amber-100 text-amber-800'];
      return <Badge className={colors[rank - 1]}>#{rank}</Badge>;
    }
    return <Badge variant="outline">#{rank}</Badge>;
  };

  const getChangeIndicator = (change: number) => {
    if (change > 0) {
      return <span className="text-green-600 text-xs">↗ +{change}</span>;
    } else if (change < 0) {
      return <span className="text-red-600 text-xs">↘ {change}</span>;
    }
    return <span className="text-gray-400 text-xs">-</span>;
  };

  const formatScore = (score: number) => {
    return new Intl.NumberFormat('pl-PL').format(score);
  };

  const renderLeaderboardList = (entries: LeaderboardEntry[], type: 'creator' | 'learner') => (
    <div className="space-y-3">
      {entries.map((entry) => (
        <div
          key={entry.userId}
          className={`flex items-center space-x-4 p-4 rounded-lg border ${
            entry.rank <= 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200' : 'bg-white border-gray-200'
          }`}
        >
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-8">
              {getRankIcon(entry.rank)}
            </div>
            <Avatar className={entry.rank <= 3 ? 'ring-2 ring-yellow-400' : ''}>
              <AvatarImage src={entry.userAvatar} />
              <AvatarFallback>{entry.userName.charAt(0)}</AvatarFallback>
            </Avatar>
          </div>

          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h4 className="font-medium">{entry.userName}</h4>
              {entry.rank <= 3 && (
                <Badge className="bg-yellow-100 text-yellow-800">
                  {entry.rank === 1 ? 'Mistrz' : entry.rank === 2 ? 'Ekspert' : 'Specjalista'}
                </Badge>
              )}
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
              <span className="font-medium text-blue-600">{formatScore(entry.score)} pkt</span>
              {getChangeIndicator(entry.change)}
              
              {type === 'creator' && (
                <>
                  <span>📚 {entry.coursesCreated} kursów</span>
                  <span>👥 {entry.studentsEnrolled} uczniów</span>
                  {entry.averageRating && (
                    <span className="flex items-center">
                      <Star className="h-3 w-3 text-yellow-400 mr-1" />
                      {entry.averageRating.toFixed(1)}
                    </span>
                  )}
                </>
              )}
            </div>
            
            {entry.badges.length > 0 && (
              <div className="flex space-x-1 mt-2">
                {entry.badges.slice(0, 3).map((badge, idx) => (
                  <span key={idx} className="text-xs">🏆</span>
                ))}
                {entry.badges.length > 3 && (
                  <span className="text-xs text-gray-500">+{entry.badges.length - 3}</span>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Weekly Highlights */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Flame className="h-5 w-5 text-orange-500" />
            <span>Gwiazdy tego tygodnia</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Creator */}
            <div className="text-center">
              <div className="mb-3">
                <Crown className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
                <h3 className="font-medium text-gray-900">Twórca Tygodnia</h3>
              </div>
              <Avatar className="w-16 h-16 mx-auto mb-3 ring-4 ring-yellow-400">
                <AvatarImage src={weeklyHighlights.topCreator.userAvatar} />
                <AvatarFallback>{weeklyHighlights.topCreator.userName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="font-semibold">{weeklyHighlights.topCreator.userName}</div>
              <div className="text-sm text-gray-600">{formatScore(weeklyHighlights.topCreator.score)} punktów</div>
            </div>

            {/* Top Learner */}
            <div className="text-center">
              <div className="mb-3">
                <BookOpen className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                <h3 className="font-medium text-gray-900">Uczeń Tygodnia</h3>
              </div>
              <Avatar className="w-16 h-16 mx-auto mb-3 ring-4 ring-blue-400">
                <AvatarImage src={weeklyHighlights.topLearner.userAvatar} />
                <AvatarFallback>{weeklyHighlights.topLearner.userName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="font-semibold">{weeklyHighlights.topLearner.userName}</div>
              <div className="text-sm text-gray-600">{formatScore(weeklyHighlights.topLearner.score)} punktów</div>
            </div>
          </div>

          {/* Rising Stars */}
          <div className="mt-6">
            <h4 className="font-medium mb-3 flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-green-500" />
              Wschodzące gwiazdy
            </h4>
            <div className="flex space-x-3 overflow-x-auto pb-2">
              {weeklyHighlights.risingStars.map((star) => (
                <div key={star.userId} className="flex-shrink-0 text-center">
                  <Avatar className="w-12 h-12 mx-auto mb-2">
                    <AvatarImage src={star.userAvatar} />
                    <AvatarFallback>{star.userName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="text-sm font-medium">{star.userName}</div>
                  <div className="text-xs text-green-600">↗ +{star.change}</div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current User Position */}
      {currentUser && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <h4 className="font-medium">Twoja pozycja</h4>
                  <p className="text-sm text-gray-600">{formatScore(currentUser.score)} punktów w tym tygodniu</p>
                </div>
              </div>
              <div className="text-right space-y-1">
                {currentUser.creatorRank && (
                  <div className="text-sm">
                    <span className="text-gray-600">Twórcy: </span>
                    <span className="font-semibold">#{currentUser.creatorRank}</span>
                  </div>
                )}
                {currentUser.learnerRank && (
                  <div className="text-sm">
                    <span className="text-gray-600">Uczniowie: </span>
                    <span className="font-semibold">#{currentUser.learnerRank}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Period Selector */}
      <div className="flex justify-center">
        <div className="inline-flex border rounded-lg p-1 bg-gray-50">
          {[
            { key: 'weekly', label: 'Tydzień', icon: Calendar },
            { key: 'monthly', label: 'Miesiąc', icon: Calendar },
            { key: 'all-time', label: 'Wszechczasów', icon: Trophy }
          ].map(({ key, label, icon: Icon }) => (
            <Button
              key={key}
              variant={selectedPeriod === key ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setSelectedPeriod(key as any)}
              className="flex items-center space-x-1"
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Leaderboards */}
      <Tabs defaultValue="creators" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="creators" className="flex items-center space-x-2">
            <Crown className="h-4 w-4" />
            <span>Ranking Twórców</span>
          </TabsTrigger>
          <TabsTrigger value="learners" className="flex items-center space-x-2">
            <BookOpen className="h-4 w-4" />
            <span>Ranking Uczniów</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="creators" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Najlepsi Twórcy</span>
                <Badge variant="outline">
                  {selectedPeriod === 'weekly' ? 'Ten tydzień' : 
                   selectedPeriod === 'monthly' ? 'Ten miesiąc' : 'Wszechczasów'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderLeaderboardList(creatorLeaderboard, 'creator')}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="learners" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Najlepsi Uczniowie</span>
                <Badge variant="outline">
                  {selectedPeriod === 'weekly' ? 'Ten tydzień' : 
                   selectedPeriod === 'monthly' ? 'Ten miesiąc' : 'Wszechczasów'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderLeaderboardList(learnerLeaderboard, 'learner')}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Achievement Showcase */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="h-5 w-5 text-purple-500" />
            <span>Najnowsze osiągnięcia</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-3 p-3 border rounded-lg bg-yellow-50 border-yellow-200">
              <div className="text-2xl">🏆</div>
              <div className="flex-1">
                <div className="font-medium">Jan Kowalski</div>
                <div className="text-sm text-gray-600">Zdobył osiągnięcie "Twórca 1000 uczniów"</div>
              </div>
              <div className="text-xs text-gray-500">2 godz. temu</div>
            </div>
            
            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <div className="text-2xl">⭐</div>
              <div className="flex-1">
                <div className="font-medium">Anna Nowak</div>
                <div className="text-sm text-gray-600">Ukończyła 50 kursów - "Pasjonat Nauki"</div>
              </div>
              <div className="text-xs text-gray-500">5 godz. temu</div>
            </div>
            
            <div className="flex items-center space-x-3 p-3 border rounded-lg">
              <div className="text-2xl">🎯</div>
              <div className="flex-1">
                <div className="font-medium">Piotr Wiśniewski</div>
                <div className="text-sm text-gray-600">Pierwszy kurs z oceną 5.0 - "Perfekcjonista"</div>
              </div>
              <div className="text-xs text-gray-500">1 dzień temu</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CommunityLeaderboard;