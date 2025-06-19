import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, CreditCard, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ packageInfo }: { packageInfo: any }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/store?success=true`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center">
          <CreditCard className="h-5 w-5 mr-2" />
          Complete Purchase
        </CardTitle>
        <div className="mt-4">
          <p className="text-2xl font-bold">{packageInfo.credits.toLocaleString()} Credits</p>
          <p className="text-3xl font-bold text-blue-600">${packageInfo.price}</p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <PaymentElement />
          <Button 
            type="submit" 
            disabled={!stripe || isProcessing} 
            className="w-full"
            size="lg"
          >
            {isProcessing ? 'Processing...' : `Pay $${packageInfo.price}`}
          </Button>
          <div className="flex items-center justify-center text-sm text-gray-500">
            <Shield className="h-4 w-4 mr-1" />
            Secured by Stripe
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default function CreditCheckout() {
  const [clientSecret, setClientSecret] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const urlParams = new URLSearchParams(window.location.search);
  const clientSecretParam = urlParams.get('clientSecret');
  const packageId = urlParams.get('package');

  const packages = {
    '500-credits': { credits: 500, price: 4.99, name: '500 Credits' },
    '1200-credits': { credits: 1200, price: 9.99, name: '1,200 Credits' },
    '2500-credits': { credits: 2500, price: 19.99, name: '2,500 Credits' }
  };

  const packageInfo = packageId ? packages[packageId as keyof typeof packages] : null;

  useEffect(() => {
    if (clientSecretParam && packageInfo) {
      setClientSecret(clientSecretParam);
    } else {
      toast({
        title: "Invalid Session",
        description: "Missing payment information",
        variant: "destructive",
      });
      setLocation('/store');
    }
  }, [clientSecretParam, packageInfo, setLocation, toast]);

  if (!clientSecret || !packageInfo) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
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
        >
          <CheckoutForm packageInfo={packageInfo} />
        </Elements>
      </div>
    </div>
  );
}