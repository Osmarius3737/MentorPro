import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Coins, Zap, Crown, Star } from "lucide-react";

interface CreditPackage {
  id: string;
  credits: number;
  price: number;
  originalPrice?: number;
  badge?: string;
  popular?: boolean;
}

interface PremiumPlan {
  id: string;
  name: string;
  price: number;
  credits: number;
  description: string;
  icon: React.ReactNode;
  features: string[];
}

const creditPackages: CreditPackage[] = [
  {
    id: "200-credits",
    credits: 200,
    price: 2.99,
    badge: "For advanced AI feature users"
  },
  {
    id: "300-credits", 
    credits: 300,
    price: 4.99,
    badge: "Exclusive premium user badge"
  },
  {
    id: "500-credits",
    credits: 500, 
    price: 7.99,
    badge: "Ultimate achievement badge"
  }
];

const premiumPlans: PremiumPlan[] = [
  {
    id: "premium-monthly",
    name: "Premium (1 Month)",
    price: 500,
    credits: 500,
    description: "Unlimited AI credits, exclusive content, priority support",
    icon: <Crown className="h-6 w-6" />,
    features: ["Unlimited AI Credits", "Exclusive Content", "Priority Support"]
  },
  {
    id: "premium-yearly",
    name: "Premium (1 Year)", 
    price: 4800,
    credits: 4800,
    description: "Annual premium with 20% savings",
    icon: <Star className="h-6 w-6" />,
    features: ["Everything in Monthly", "20% Savings", "Exclusive Badge"]
  }
];

const additionalCredits: CreditPackage[] = [
  {
    id: "500-addon",
    credits: 500,
    price: 4.99
  },
  {
    id: "1200-addon", 
    credits: 1200,
    price: 9.99,
    originalPrice: 12.99,
    badge: "Best Value!",
    popular: true
  },
  {
    id: "2500-addon",
    credits: 2500,
    price: 19.99
  }
];

export default function Store() {
  const [loading, setLoading] = useState<string | null>(null);
  const { toast } = useToast();

  const handlePurchase = async (item: CreditPackage | PremiumPlan, type: 'credits' | 'premium') => {
    try {
      setLoading(item.id);
      
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          amount: item.price,
          metadata: {
            type,
            itemId: item.id,
            credits: 'credits' in item ? item.credits : ('price' in item ? item.price : 0),
            name: 'name' in item ? item.name : `${('credits' in item ? item.credits : 0)} Credits`
          }
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Payment failed');
      }

      const { clientSecret } = await response.json();
      
      // Redirect to simplified checkout
      window.location.href = `/checkout?secret=${encodeURIComponent(clientSecret)}&item=${item.id}&type=${type}`;
      
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to start payment",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Mentor Store</h1>
        <p className="text-gray-600">Unlock premium features and get more AI credits</p>
      </div>

      {/* Credit Packages */}
      <section className="mb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {creditPackages.map((pkg) => (
            <Card key={pkg.id} className="relative">
              <CardHeader className="text-center">
                <Coins className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <CardTitle>💎 {pkg.credits}</CardTitle>
                <CardDescription>{pkg.badge}</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button 
                  onClick={() => handlePurchase(pkg, 'credits')}
                  disabled={loading === pkg.id}
                  className="w-full"
                >
                  {loading === pkg.id ? 'Processing...' : 'Purchase'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Premium Plans */}
      <section className="mb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {premiumPlans.map((plan) => (
            <Card key={plan.id} className="relative">
              <CardHeader>
                <div className="flex items-center gap-2">
                  {plan.icon}
                  <CardTitle>{plan.name}</CardTitle>
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-4">💎 {plan.credits}</div>
                <Button 
                  onClick={() => handlePurchase(plan, 'premium')}
                  disabled={loading === plan.id}
                  className="w-full"
                >
                  {loading === plan.id ? 'Processing...' : 'Purchase'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Additional Credits */}
      <section>
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">📂 Need More Credits?</h2>
          <p className="text-gray-600">Purchase Mentor Credits to unlock premium features and badges</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {additionalCredits.map((pkg) => (
            <Card key={pkg.id} className={`relative ${pkg.popular ? 'ring-2 ring-blue-500' : ''}`}>
              {pkg.popular && (
                <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-blue-500">
                  {pkg.badge}
                </Badge>
              )}
              <CardHeader className="text-center">
                <Coins className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <CardTitle>{pkg.credits} Credits</CardTitle>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl font-bold">${pkg.price}</span>
                  {pkg.originalPrice && (
                    <span className="text-sm text-gray-500 line-through">${pkg.originalPrice}</span>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => handlePurchase(pkg, 'credits')}
                  disabled={loading === pkg.id}
                  className="w-full"
                  variant={pkg.popular ? "default" : "outline"}
                >
                  {loading === pkg.id ? 'Processing...' : 'Buy Now'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}