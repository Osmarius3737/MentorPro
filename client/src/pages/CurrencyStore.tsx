import { useEffect } from 'react';
import { Link } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import useAuthStore from '@/store/useAuthStore';
import { Star, Award, BookOpen, Gift, DollarSign, Check, Info, Loader2 } from 'lucide-react';

const CurrencyStore = () => {
  const { user, isAuthenticated } = useAuthStore();
  
  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, []);
  
  // Ways to earn points
  const earningMethods = [
    { 
      title: 'Complete Lessons', 
      description: 'Earn 10 points for each lesson you complete', 
      reward: 10,
      icon: <BookOpen className="h-8 w-8 text-primary" /> 
    },
    { 
      title: 'Complete Courses', 
      description: 'Earn 100 points when you finish an entire course', 
      reward: 100,
      icon: <Award className="h-8 w-8 text-green-500" /> 
    },
    { 
      title: 'Create Content', 
      description: 'Earn points when users enroll in your courses', 
      reward: 'Varies',
      icon: <Gift className="h-8 w-8 text-purple-500" /> 
    }
  ];
  
  // Premium features
  const premiumFeatures = [
    {
      title: 'Premium Courses',
      description: 'Unlock expert-led courses with in-depth content',
      cost: '50-500',
      icon: <Star className="h-8 w-8 text-accent-500" />
    },
    {
      title: 'Enhanced Profile',
      description: 'Stand out with a premium profile badge and features',
      cost: '200',
      icon: <Award className="h-8 w-8 text-blue-500" />
    },
    {
      title: 'Priority Support',
      description: 'Get faster responses from our support team',
      cost: '300',
      icon: <Info className="h-8 w-8 text-emerald-500" />
    }
  ];

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <Star className="h-16 w-16 text-accent-500 mb-4" />
            <h1 className="text-2xl font-bold text-center mb-2">Sign in to access the Currency Store</h1>
            <p className="text-center text-gray-500 mb-6">
              Earn and spend virtual currency to unlock premium courses and features
            </p>
            <div className="flex gap-4">
              <Button asChild variant="outline">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Sign up</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Currency Store</h1>
        <p className="text-xl text-neutral-500 max-w-3xl mx-auto">
          Earn virtual currency by learning and creating. Spend it on premium courses and features.
        </p>
      </div>
      
      {/* Currency Balance Card */}
      <div className="mb-12">
        <Card className="bg-accent-50 border-accent-200">
          <CardContent className="flex flex-col sm:flex-row justify-between items-center py-8">
            <div className="flex items-center mb-4 sm:mb-0">
              <div className="bg-accent-100 p-4 rounded-full">
                <Star className="h-8 w-8 text-accent-500" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-accent-700">Your Currency Balance</p>
                <h2 className="text-3xl font-bold text-accent-900">{user?.currency || 0} points</h2>
              </div>
            </div>
            
            <div className="flex gap-4">
              <Button asChild variant="outline">
                <Link href="/explore">Browse Courses</Link>
              </Button>
              <Button asChild>
                <Link href="/dashboard">My Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Earning Methods Section */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold mb-6">Ways to Earn Currency</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {earningMethods.map((method, index) => (
            <Card key={index} className="h-full">
              <CardHeader>
                <div className="flex justify-between items-start">
                  {method.icon}
                  <Badge variant="outline" className="bg-green-50 text-green-700">
                    +{method.reward} <Star className="inline h-3 w-3 ml-1" />
                  </Badge>
                </div>
                <CardTitle className="mt-4">{method.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-500">{method.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      
      <Separator className="my-12" />
      
      {/* Spending Options Section */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold mb-6">What You Can Unlock</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {premiumFeatures.map((feature, index) => (
            <Card key={index} className="h-full">
              <CardHeader>
                <div className="flex justify-between items-start">
                  {feature.icon}
                  <Badge variant="outline" className="bg-accent-50 text-accent-700">
                    {feature.cost} <Star className="inline h-3 w-3 ml-1" />
                  </Badge>
                </div>
                <CardTitle className="mt-4">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-500">{feature.description}</p>
              </CardContent>
              <CardFooter>
                <Button className="w-full" variant="outline">
                  Learn More
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
      
      {/* FAQ Section */}
      <div className="bg-gray-50 rounded-lg p-8 mb-12">
        <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium mb-2">How do I earn currency?</h3>
            <p className="text-neutral-500">
              You earn currency by completing lessons, finishing courses, and creating content that others enroll in. 
              The more active you are on the platform, the more currency you'll earn.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium mb-2">What can I spend currency on?</h3>
            <p className="text-neutral-500">
              You can use your currency to enroll in premium courses, unlock special features, 
              and access exclusive content created by our top mentors.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium mb-2">Does currency expire?</h3>
            <p className="text-neutral-500">
              No, your earned currency does not expire. It remains in your account until you decide to spend it.
            </p>
          </div>
        </div>
      </div>
      
      {/* CTA Section */}
      <Card>
        <CardContent className="flex flex-col md:flex-row justify-between items-center py-12">
          <div className="mb-6 md:mb-0 md:mr-6">
            <h2 className="text-2xl font-bold mb-2">Ready to boost your learning?</h2>
            <p className="text-neutral-500">
              Start earning currency today by exploring courses and completing lessons.
            </p>
          </div>
          <div className="flex gap-4">
            <Button asChild variant="outline">
              <Link href="/explore">Browse Courses</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CurrencyStore;
