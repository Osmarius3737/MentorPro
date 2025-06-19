import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Coins } from "lucide-react";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ itemInfo }: { itemInfo: any }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!stripe || !elements) {
      setIsLoading(false);
      return;
    }

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + '/store?success=true',
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: "Thank you for your purchase!",
      });
    }
    setIsLoading(false);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => setLocation('/store')}
          className="flex items-center mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Store
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Coins className="h-5 w-5 mr-2 text-blue-600" />
            Complete Purchase
          </CardTitle>
          <CardDescription>
            {itemInfo.name} - ${itemInfo.price}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <PaymentElement />
            <Button 
              type="submit" 
              className="w-full" 
              disabled={!stripe || isLoading}
            >
              {isLoading ? 'Processing...' : `Pay $${itemInfo.price}`}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Get URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const secretParam = urlParams.get('secret');
  const itemId = urlParams.get('item');
  const type = urlParams.get('type');

  // Simple item info lookup
  const getItemInfo = (id: string | null, type: string | null) => {
    if (!id || !type) return null;
    
    // Basic item mapping - you can expand this
    const items: Record<string, any> = {
      '200-credits': { name: '200 Credits', price: 2.99 },
      '300-credits': { name: '300 Credits', price: 4.99 },
      '500-credits': { name: '500 Credits', price: 7.99 },
      '500-addon': { name: '500 Credits', price: 4.99 },
      '1200-addon': { name: '1,200 Credits', price: 9.99 },
      '2500-addon': { name: '2,500 Credits', price: 19.99 },
      'premium-monthly': { name: 'Premium (1 Month)', price: 500 },
      'premium-yearly': { name: 'Premium (1 Year)', price: 4800 },
    };
    
    return items[id] || { name: 'Unknown Item', price: 0 };
  };

  const itemInfo = getItemInfo(itemId, type);

  useEffect(() => {
    if (secretParam) {
      console.log('Payment secret received:', secretParam.substring(0, 20) + '...');
      setClientSecret(decodeURIComponent(secretParam));
    } else {
      toast({
        title: "Error",
        description: "Missing payment information",
        variant: "destructive",
      });
      setLocation('/store');
    }
  }, [secretParam, setLocation, toast]);

  if (!clientSecret || !itemInfo) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  return (
    <Elements 
      stripe={stripePromise} 
      options={{ 
        clientSecret,
        appearance: {
          theme: 'stripe',
        },
      }}
    >
      <CheckoutForm itemInfo={itemInfo} />
    </Elements>
  );
}