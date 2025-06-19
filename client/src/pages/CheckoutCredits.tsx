import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Coins, ArrowLeft } from "lucide-react";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ packageInfo }: { packageInfo: any }) => {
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
        description: `Successfully purchased ${packageInfo.credits} credits!`,
      });
      setLocation('/store?success=true');
    }
    
    setIsLoading(false);
  }

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Coins className="h-5 w-5 mr-2 text-blue-600" />
            Purchase Credits
          </CardTitle>
          <CardDescription>
            Complete your purchase of {packageInfo.credits} credits for ${packageInfo.price}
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
              {isLoading ? 'Processing...' : `Pay $${packageInfo.price}`}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default function CheckoutCredits() {
  const [clientSecret, setClientSecret] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Get URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const clientSecretParam = urlParams.get('clientSecret');
  const packageId = urlParams.get('package');

  // Package information
  const packages = {
    '500-credits': { credits: 500, price: 4.99, name: '500 Credits' },
    '1200-credits': { credits: 1200, price: 9.99, name: '1,200 Credits' },
    '2500-credits': { credits: 2500, price: 19.99, name: '2,500 Credits' }
  };

  const packageInfo = packageId ? packages[packageId as keyof typeof packages] : null;

  useEffect(() => {
    console.log('Raw URL params:', window.location.search);
    console.log('Client Secret param:', clientSecretParam);
    console.log('Package ID param:', packageId);
    
    if (clientSecretParam) {
      console.log('Client Secret received:', clientSecretParam);
      console.log('Client Secret length:', clientSecretParam.length);
      
      // Decode the client secret if it's URL encoded
      const decodedClientSecret = decodeURIComponent(clientSecretParam);
      console.log('Decoded client secret:', decodedClientSecret);
      
      setClientSecret(decodedClientSecret);
    } else {
      console.error('Invalid client secret:', clientSecretParam);
      toast({
        title: "Error",
        description: "Missing payment session",
        variant: "destructive",
      });
      setLocation('/store');
    }
  }, [clientSecretParam, setLocation, toast]);

  if (!clientSecret || !packageInfo) {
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
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => setLocation('/store')}
          className="flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Store
        </Button>
      </div>

      <Elements 
        stripe={stripePromise} 
        options={{ 
          clientSecret,
          appearance: {
            theme: 'stripe',
          },
        }}
        onError={(error) => {
          console.error('Stripe Elements error:', error);
          toast({
            title: "Payment Error",
            description: error.message || "Payment system error",
            variant: "destructive",
          });
        }}
      >
        <CheckoutForm packageInfo={packageInfo} />
      </Elements>
    </div>
  );
}