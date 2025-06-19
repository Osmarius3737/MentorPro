import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { 
  Coins, ShoppingCart, Zap, Star, Crown, Award, Trophy, Shield,
  Sparkles, Brain, Rocket, Target, Diamond, Gift, CreditCard,
  Check, Plus, Minus, Clock, History, Package
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import BuyNowButton from '@/components/BuyNowButton';

interface StoreItem {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'badge' | 'credits' | 'premium';
  icon: any;
  color: string;
  category: string;
  owned?: boolean;
}

interface Purchase {
  id: string;
  itemId: string;
  itemName: string;
  price: number;
  type: string;
  timestamp: Date;
}

export default function MentorStore() {
  const { user, isLoading: authLoading } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState<StoreItem | null>(null);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [userCredits, setUserCredits] = useState(user?.currency || 0);
  const [ownedBadges, setOwnedBadges] = useState<string[]>([]);
  const [aiCredits, setAiCredits] = useState(100);
  const [purchaseHistory, setPurchaseHistory] = useState<Purchase[]>([]);
  
  const { toast } = useToast();

  // Fetch courses data
  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ['/api/courses'],
    enabled: !!user
  });

  // Store Items
  const storeItems: StoreItem[] = [
    // AI Credits
    {
      id: 'ai-credits-50',
      name: '50 AI Credits',
      description: 'Generate content, get AI assistance, and create quizzes',
      price: 100,
      type: 'credits',
      icon: Zap,
      color: 'text-blue-600 bg-blue-100',
      category: 'ai-credits'
    },
    {
      id: 'ai-credits-100',
      name: '100 AI Credits',
      description: 'Extended AI assistance for content creation',
      price: 180,
      type: 'credits',
      icon: Brain,
      color: 'text-purple-600 bg-purple-100',
      category: 'ai-credits'
    },
    {
      id: 'ai-credits-250',
      name: '250 AI Credits',
      description: 'Premium AI package for power users',
      price: 400,
      type: 'credits',
      icon: Rocket,
      color: 'text-orange-600 bg-orange-100',
      category: 'ai-credits'
    },
    
    // Profile Badges
    {
      id: 'badge-star-student',
      name: 'Star Student',
      description: 'Show your dedication to learning',
      price: 50,
      type: 'badge',
      icon: Star,
      color: 'text-yellow-600 bg-yellow-100',
      category: 'badges'
    },
    {
      id: 'badge-knowledge-seeker',
      name: 'Knowledge Seeker',
      description: 'Display your passion for knowledge',
      price: 75,
      type: 'badge',
      icon: Target,
      color: 'text-green-600 bg-green-100',
      category: 'badges'
    },
    {
      id: 'badge-course-master',
      name: 'Course Master',
      description: 'Elite badge for course completion experts',
      price: 150,
      type: 'badge',
      icon: Crown,
      color: 'text-purple-600 bg-purple-100',
      category: 'badges'
    },
    {
      id: 'badge-ai-pioneer',
      name: 'AI Pioneer',
      description: 'For advanced AI feature users',
      price: 200,
      type: 'badge',
      icon: Sparkles,
      color: 'text-cyan-600 bg-cyan-100',
      category: 'badges'
    },
    {
      id: 'badge-mentor-elite',
      name: 'Mentor Elite',
      description: 'Exclusive premium user badge',
      price: 300,
      type: 'badge',
      icon: Diamond,
      color: 'text-indigo-600 bg-indigo-100',
      category: 'badges'
    },
    {
      id: 'badge-champion',
      name: 'Learning Champion',
      description: 'Ultimate achievement badge',
      price: 500,
      type: 'badge',
      icon: Trophy,
      color: 'text-amber-600 bg-amber-100',
      category: 'badges'
    },

    // Premium Features
    {
      id: 'premium-month',
      name: 'Premium (1 Month)',
      description: 'Unlimited AI credits, exclusive content, priority support',
      price: 500,
      type: 'premium',
      icon: Shield,
      color: 'text-emerald-600 bg-emerald-100',
      category: 'premium'
    },
    {
      id: 'premium-year',
      name: 'Premium (1 Year)',
      description: 'Annual premium with 20% savings',
      price: 4800,
      type: 'premium',
      icon: Award,
      color: 'text-rose-600 bg-rose-100',
      category: 'premium'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Items', icon: Package },
    { id: 'ai-credits', name: 'AI Credits', icon: Zap },
    { id: 'badges', name: 'Profile Badges', icon: Award },
    { id: 'premium', name: 'Premium', icon: Crown }
  ];

  const filteredItems = selectedCategory === 'all' 
    ? storeItems 
    : storeItems.filter(item => item.category === selectedCategory);

  const handlePurchase = async () => {
    if (!selectedItem || !user) return;

    if (userCredits < selectedItem.price) {
      toast({
        title: "Insufficient Credits",
        description: "You don't have enough credits for this purchase.",
        variant: "destructive",
      });
      return;
    }

    // Deduct credits
    setUserCredits(prev => prev - selectedItem.price);

    // Handle different item types
    if (selectedItem.type === 'badge') {
      setOwnedBadges(prev => [...prev, selectedItem.id]);
    } else if (selectedItem.type === 'credits') {
      const creditAmount = parseInt(selectedItem.name.split(' ')[0]);
      setAiCredits(prev => prev + creditAmount);
    }

    // Add to purchase history
    const purchase: Purchase = {
      id: Date.now().toString(),
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      price: selectedItem.price,
      type: selectedItem.type,
      timestamp: new Date()
    };
    setPurchaseHistory(prev => [purchase, ...prev]);

    toast({
      title: "Purchase Successful!",
      description: `You've purchased ${selectedItem.name}`,
    });

    setShowPurchaseDialog(false);
    setSelectedItem(null);
  };

  const openPurchaseDialog = (item: StoreItem) => {
    if (item.type === 'badge' && ownedBadges.includes(item.id)) {
      toast({
        title: "Already Owned",
        description: "You already own this badge.",
        variant: "destructive",
      });
      return;
    }
    setSelectedItem(item);
    setShowPurchaseDialog(true);
  };

  const formatCredits = (amount: number) => {
    return new Intl.NumberFormat('en-US').format(amount);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Mentor Store...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please sign in to access the Mentor Store</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild>
              <a href="/auth">Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Mentor Store</h1>
          <p className="text-gray-600">Enhance your learning experience with premium features and badges</p>
        </div>

        {/* Currency Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <Coins className="h-4 w-4 mr-2" />
                Mentor Credits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{formatCredits(userCredits)}</div>
              <p className="text-xs text-muted-foreground">Available for purchases</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <Zap className="h-4 w-4 mr-2" />
                AI Credits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{aiCredits}</div>
              <p className="text-xs text-muted-foreground">For AI features</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <Award className="h-4 w-4 mr-2" />
                Profile Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{ownedBadges.length}</div>
              <p className="text-xs text-muted-foreground">Badges collected</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="courses" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="store">Store Items</TabsTrigger>
            <TabsTrigger value="history">Purchase History</TabsTrigger>
          </TabsList>

          {/* Courses Tab */}
          <TabsContent value="courses" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  Available Courses
                </CardTitle>
                <CardDescription>Purchase courses to expand your knowledge</CardDescription>
              </CardHeader>
              <CardContent>
                {coursesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading courses...</p>
                  </div>
                ) : courses.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No courses available</h3>
                    <p className="text-gray-600">Check back later for new courses</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((course: any) => (
                      <Card key={course.id} className="relative overflow-hidden hover:shadow-lg transition-shadow">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-lg line-clamp-2">{course.title}</CardTitle>
                              <CardDescription className="mt-2 line-clamp-3">
                                {course.description}
                              </CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                <span className="text-sm font-medium">{course.rating || 4.5}</span>
                                <span className="text-sm text-gray-500">({course.enrollmentCount || 0} enrolled)</span>
                              </div>
                              {course.estimatedTime && (
                                <div className="flex items-center text-sm text-gray-500">
                                  <Clock className="h-4 w-4 mr-1" />
                                  {course.estimatedTime}
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div className="text-2xl font-bold text-blue-600">
                                {course.price === 0 ? 'Free' : `$${course.price}`}
                              </div>
                              <BuyNowButton 
                                courseId={course.id}
                                coursePrice={course.price}
                                size="sm"
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Store Items Tab */}
          <TabsContent value="store" className="space-y-6 mt-6">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 mb-6">
              {categories.map((category) => {
                const IconComponent = category.icon;
                return (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category.id)}
                    className="flex items-center"
                  >
                    <IconComponent className="h-4 w-4 mr-2" />
                    {category.name}
                  </Button>
                );
              })}
            </div>

            {/* Store Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => {
                const IconComponent = item.icon;
                const isOwned = item.type === 'badge' && ownedBadges.includes(item.id);
                const canAfford = userCredits >= item.price;

                return (
                  <Card key={item.id} className={`relative overflow-hidden ${isOwned ? 'ring-2 ring-green-500' : ''}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className={`p-3 rounded-lg ${item.color}`}>
                          <IconComponent className="h-6 w-6" />
                        </div>
                        {isOwned && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            <Check className="h-3 w-3 mr-1" />
                            Owned
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg">{item.name}</CardTitle>
                      <CardDescription>{item.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Coins className="h-4 w-4 text-blue-600 mr-1" />
                          <span className="text-lg font-bold">{formatCredits(item.price)}</span>
                        </div>
                        <Button
                          onClick={() => openPurchaseDialog(item)}
                          disabled={isOwned || !canAfford}
                          variant={canAfford && !isOwned ? "default" : "outline"}
                          size="sm"
                        >
                          {isOwned ? "Owned" : !canAfford ? "Insufficient Credits" : "Purchase"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Credit Purchase Section */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="h-5 w-5 mr-2" />
                  Need More Credits?
                </CardTitle>
                <CardDescription>
                  Purchase Mentor Credits to unlock premium features and badges
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg text-center">
                    <Coins className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                    <h3 className="font-medium">500 Credits</h3>
                    <p className="text-sm text-gray-600 mb-2">$4.99</p>
                    <Button size="sm" className="w-full">Buy Now</Button>
                  </div>
                  <div className="p-4 border rounded-lg text-center border-blue-500 bg-blue-50">
                    <Coins className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                    <h3 className="font-medium">1,200 Credits</h3>
                    <p className="text-sm text-gray-600 mb-2">$9.99 <span className="text-green-600">(Best Value)</span></p>
                    <Button size="sm" className="w-full">Buy Now</Button>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <Coins className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                    <h3 className="font-medium">2,500 Credits</h3>
                    <p className="text-sm text-gray-600 mb-2">$19.99</p>
                    <Button size="sm" className="w-full">Buy Now</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Purchase History Tab */}
          <TabsContent value="history" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <History className="h-5 w-5 mr-2" />
                  Purchase History
                </CardTitle>
                <CardDescription>Your recent purchases and transactions</CardDescription>
              </CardHeader>
              <CardContent>
                {purchaseHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No purchases yet</h3>
                    <p className="text-gray-600">Your purchase history will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {purchaseHistory.map((purchase) => (
                      <div key={purchase.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="p-2 bg-blue-100 rounded-full">
                            <ShoppingCart className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">{purchase.itemName}</p>
                            <p className="text-sm text-gray-500">
                              {purchase.type === 'badge' ? 'Profile Badge' : 
                               purchase.type === 'credits' ? 'AI Credits' : 'Premium Feature'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center text-blue-600">
                            <Coins className="h-4 w-4 mr-1" />
                            <span className="font-medium">{formatCredits(purchase.price)}</span>
                          </div>
                          <p className="text-sm text-gray-500">
                            {purchase.timestamp.toLocaleDateString()} {purchase.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Purchase Confirmation Dialog */}
        <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm Purchase</DialogTitle>
              <DialogDescription>
                Are you sure you want to purchase this item?
              </DialogDescription>
            </DialogHeader>
            
            {selectedItem && (
              <div className="space-y-4">
                <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className={`p-3 rounded-lg ${selectedItem.color}`}>
                    <selectedItem.icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">{selectedItem.name}</h3>
                    <p className="text-sm text-gray-600">{selectedItem.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between py-2 border-t">
                  <span>Price:</span>
                  <div className="flex items-center">
                    <Coins className="h-4 w-4 text-blue-600 mr-1" />
                    <span className="font-bold">{formatCredits(selectedItem.price)} Credits</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between py-2">
                  <span>Your Balance:</span>
                  <div className="flex items-center">
                    <Coins className="h-4 w-4 text-blue-600 mr-1" />
                    <span>{formatCredits(userCredits)} Credits</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between py-2 border-t font-medium">
                  <span>After Purchase:</span>
                  <div className="flex items-center">
                    <Coins className="h-4 w-4 text-blue-600 mr-1" />
                    <span>{formatCredits(userCredits - selectedItem.price)} Credits</span>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowPurchaseDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handlePurchase}
                disabled={!selectedItem || userCredits < selectedItem.price}
              >
                Confirm Purchase
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}