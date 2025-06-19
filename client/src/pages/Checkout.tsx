import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface CheckoutFormProps {
  courseId: number;
  courseTitle: string;
  coursePrice: number;
}

const CheckoutForm = ({ courseId, courseTitle, coursePrice }: CheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Confirm the payment on the backend
      try {
        await apiRequest("POST", "/api/confirm-payment", {
          paymentIntentId: paymentIntent.id
        });
        
        toast({
          title: "Payment Successful",
          description: "You now have access to this course!",
        });
        
        // Redirect to the course page
        setLocation(`/courses/${courseId}`);
      } catch (error) {
        toast({
          title: "Payment Processing Error",
          description: "Payment succeeded but there was an issue completing your enrollment. Please contact support.",
          variant: "destructive",
        });
      }
      setIsProcessing(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Complete Your Purchase</CardTitle>
        <CardDescription>
          You're purchasing: {courseTitle}
        </CardDescription>
        <div className="text-2xl font-bold text-primary">
          ${(coursePrice / 100).toFixed(2)}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <PaymentElement />
          <Button 
            type="submit" 
            disabled={!stripe || isProcessing}
            className="w-full"
          >
            {isProcessing ? "Processing..." : `Pay $${(coursePrice / 100).toFixed(2)}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

interface CheckoutProps {
  courseId: number;
}

export default function Checkout({ courseId }: CheckoutProps) {
  const [clientSecret, setClientSecret] = useState("");
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    const initializePayment = async () => {
      try {
        // First get course details
        const courseResponse = await apiRequest("GET", `/api/courses/${courseId}`);
        const courseData = await courseResponse.json();
        setCourse(courseData);

        // Check if user is already enrolled or has purchased
        const purchaseCheck = await apiRequest("GET", `/api/purchases/course/${courseId}`);
        const purchaseData = await purchaseCheck.json();
        
        if (purchaseData.purchased) {
          toast({
            title: "Already Purchased",
            description: "You already have access to this course!",
          });
          setLocation(`/courses/${courseId}`);
          return;
        }

        // Create payment intent
        const response = await apiRequest("POST", "/api/create-payment-intent", { 
          courseId: courseId 
        });
        const data = await response.json();
        
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        } else {
          throw new Error(data.message || "Failed to create payment intent");
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to initialize payment",
          variant: "destructive",
        });
        setLocation("/courses");
      } finally {
        setLoading(false);
      }
    };

    initializePayment();
  }, [courseId, toast, setLocation]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  if (!clientSecret || !course) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Card className="w-full max-w-md mx-auto">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Unable to load payment information. Please try again.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Make SURE to wrap the form in <Elements> which provides the stripe context.
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Elements stripe={stripePromise} options={{ clientSecret }}>
        <CheckoutForm 
          courseId={courseId}
          courseTitle={course.title}
          coursePrice={course.price * 100} // Convert to cents for display
        />
      </Elements>
    </div>
  );
}