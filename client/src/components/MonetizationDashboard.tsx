import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Coins, 
  Crown, 
  TrendingUp, 
  Award, 
  ShoppingCart, 
  Star,
  Users,
  DollarSign,
  Zap,
  Gift
} from 'lucide-react';

interface UserStats {
  currency: number;
  subscriptionType: 'free' | 'mentor_plus';
  subscriptionEndsAt?: string;
  totalEarnings: number;
  coursesCreated: number;
  studentsEnrolled: number;
  averageRating: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  badge: string;
  unlockedAt?: string;
  progress?: number;
  target?: number;
}

interface MonetizationDashboardProps {
  userStats: UserStats;
  achievements: Achievement[];
  onPurchaseCurrency: (amount: number) => void;
  onUpgradeSubscription: () => void;
}

const MonetizationDashboard: React.FC<MonetizationDashboardProps> = ({
  userStats,
  achievements,
  onPurchaseCurrency,
  onUpgradeSubscription
}) => {
  const [showCurrencyPurchase, setShowCurrencyPurchase] = useState(false);

  const currencyPackages = [
    { amount: 100, price: 4.99, bonus: 0, popular: false },
    { amount: 500, price: 19.99, bonus: 50, popular: true },
    { amount: 1000, price: 34.99, bonus: 150, popular: false },
    { amount: 2500, price: 79.99, bonus: 500, popular: false },
  ];

  const subscriptionFeatures = [
    'Nielimitowane generowanie treści AI',
    'Zaawansowana analiza postępów uczniów',
    'Priorytetowa obsługa klienta',
    'Dostęp do ekskluzywnych szablonów',
    'Współpraca nad kursami w zespole',
    'Brak reklam w aplikacji',
    'Eksport kursów do różnych formatów'
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL').format(amount);
  };

  const getAchievementBadge = (achievement: Achievement) => {
    const badgeClass = achievement.unlockedAt 
      ? 'bg-yellow-100 border-yellow-300 text-yellow-800'
      : 'bg-gray-100 border-gray-300 text-gray-600';
    
    return (
      <div className={`inline-flex items-center px-2 py-1 rounded-full border text-xs font-medium ${badgeClass}`}>
        <Award className="h-3 w-3 mr-1" />
        {achievement.badge}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Currency and Subscription Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Virtual Currency */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Coins className="h-5 w-5 text-yellow-500" />
              <span>Twoja waluta</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600 mb-2">
                {formatCurrency(userStats.currency)}
              </div>
              <p className="text-sm text-gray-600 mb-4">MentorCoins</p>
              
              <Button 
                onClick={() => setShowCurrencyPurchase(!showCurrencyPurchase)}
                className="w-full"
              >
                <Coins className="h-4 w-4 mr-2" />
                Kup MentorCoins
              </Button>
            </div>

            {showCurrencyPurchase && (
              <div className="mt-4 space-y-3">
                <Separator />
                <h4 className="font-medium text-sm">Pakiety MentorCoins</h4>
                {currencyPackages.map((pkg, index) => (
                  <div key={index} className={`p-3 border rounded-lg ${pkg.popular ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">
                          {formatCurrency(pkg.amount + pkg.bonus)} MC
                          {pkg.popular && (
                            <Badge className="ml-2 bg-blue-500">Popularne</Badge>
                          )}
                        </div>
                        {pkg.bonus > 0 && (
                          <div className="text-xs text-green-600">
                            +{formatCurrency(pkg.bonus)} bonus
                          </div>
                        )}
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => onPurchaseCurrency(pkg.amount + pkg.bonus)}
                      >
                        ${pkg.price}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscription Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Crown className="h-5 w-5 text-purple-500" />
              <span>Subskrypcja</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-2xl font-bold mb-2">
                {userStats.subscriptionType === 'mentor_plus' ? (
                  <span className="text-purple-600">Mentor+</span>
                ) : (
                  <span className="text-gray-600">Darmowy</span>
                )}
              </div>
              
              {userStats.subscriptionType === 'mentor_plus' && userStats.subscriptionEndsAt && (
                <p className="text-sm text-gray-600 mb-4">
                  Aktywne do {new Date(userStats.subscriptionEndsAt).toLocaleDateString('pl-PL')}
                </p>
              )}

              {userStats.subscriptionType === 'free' ? (
                <div>
                  <div className="space-y-2 mb-4">
                    <div className="text-left">
                      <div className="text-sm font-medium mb-1">Mentor+ - 29.99 zł/miesiąc</div>
                      <ul className="text-xs space-y-1 text-gray-600">
                        {subscriptionFeatures.slice(0, 3).map((feature, idx) => (
                          <li key={idx} className="flex items-center">
                            <Zap className="h-3 w-3 mr-1 text-purple-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <Button onClick={onUpgradeSubscription} className="w-full bg-purple-600 hover:bg-purple-700">
                    <Crown className="h-4 w-4 mr-2" />
                    Przejdź na Mentor+
                  </Button>
                </div>
              ) : (
                <Button variant="outline" className="w-full">
                  Zarządzaj subskrypcją
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Creator Earnings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            <span>Statystyki twórcy</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(userStats.totalEarnings)}
              </div>
              <p className="text-sm text-gray-600">Łączne zarobki</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {userStats.coursesCreated}
              </div>
              <p className="text-sm text-gray-600">Kursy utworzone</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(userStats.studentsEnrolled)}
              </div>
              <p className="text-sm text-gray-600">Uczniowie</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600 flex items-center justify-center">
                {userStats.averageRating.toFixed(1)}
                <Star className="h-4 w-4 ml-1 fill-current" />
              </div>
              <p className="text-sm text-gray-600">Średnia ocena</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements System */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="h-5 w-5 text-orange-500" />
            <span>Osiągnięcia</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((achievement) => (
              <div key={achievement.id} className={`p-4 border rounded-lg ${
                achievement.unlockedAt ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200'
              }`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium">{achievement.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                  </div>
                  {getAchievementBadge(achievement)}
                </div>
                
                {!achievement.unlockedAt && achievement.progress !== undefined && achievement.target && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Postęp</span>
                      <span>{achievement.progress}/{achievement.target}</span>
                    </div>
                    <Progress 
                      value={(achievement.progress / achievement.target) * 100} 
                      className="h-2"
                    />
                  </div>
                )}
                
                {achievement.unlockedAt && (
                  <div className="text-xs text-yellow-700 mt-2">
                    Odblokowane {new Date(achievement.unlockedAt).toLocaleDateString('pl-PL')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Course Marketplace Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <ShoppingCart className="h-5 w-5 text-blue-500" />
            <span>Marketplace</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <ShoppingCart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium mb-2">Sprzedawaj swoje kursy</h3>
            <p className="text-gray-600 mb-4">
              Zarabiaj MentorCoins sprzedając kursy innym użytkownikom
            </p>
            <div className="space-y-2 mb-4">
              <div className="text-sm text-gray-600">
                • Ustal własne ceny w MentorCoins
              </div>
              <div className="text-sm text-gray-600">
                • Otrzymuj 70% z każdej sprzedaży
              </div>
              <div className="text-sm text-gray-600">
                • Śledź statystyki sprzedaży
              </div>
            </div>
            <Button className="w-full md:w-auto">
              Opublikuj kurs na marketplace
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Challenges */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Gift className="h-5 w-5 text-pink-500" />
            <span>Wyzwania tygodnia</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <h4 className="font-medium">Utwórz 3 lekcje</h4>
                <p className="text-sm text-gray-600">Nagroda: 50 MC</p>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">2/3</div>
                <Progress value={66} className="w-20 h-2" />
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <h4 className="font-medium">Otrzymaj 5 pozytywnych recenzji</h4>
                <p className="text-sm text-gray-600">Nagroda: 100 MC</p>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">1/5</div>
                <Progress value={20} className="w-20 h-2" />
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg bg-green-50 border-green-200">
              <div>
                <h4 className="font-medium text-green-800">Zaloguj się 7 dni z rzędu</h4>
                <p className="text-sm text-green-600">Nagroda: 25 MC - Ukończone!</p>
              </div>
              <Badge className="bg-green-500">Gotowe</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MonetizationDashboard;