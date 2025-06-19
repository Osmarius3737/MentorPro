import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ShoppingCart, Loader2 } from "lucide-react";

interface BuyNowButtonProps {
  courseId: number;
  coursePrice: number;
  className?: string;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
}

export default function BuyNowButton({ 
  courseId, 
  coursePrice, 
  className = "",
  size = "default",
  variant = "default"
}: BuyNowButtonProps) {
  const [isChecking, setIsChecking] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleBuyNow = async () => {
    if (coursePrice === 0) {
      // Free course - enroll directly
      try {
        setIsChecking(true);
        await apiRequest("POST", "/api/enrollments", { courseId });
        toast({
          title: "Enrolled Successfully",
          description: "You now have access to this free course!",
        });
        setLocation(`/courses/${courseId}`);
      } catch (error: any) {
        toast({
          title: "Enrollment Error",
          description: error.message || "Failed to enroll in course",
          variant: "destructive",
        });
      } finally {
        setIsChecking(false);
      }
      return;
    }

    // Paid course - check if already purchased
    try {
      setIsChecking(true);
      const response = await apiRequest("GET", `/api/purchases/course/${courseId}`);
      const data = await response.json();
      
      if (data.purchased) {
        toast({
          title: "Already Purchased",
          description: "You already have access to this course!",
        });
        setLocation(`/courses/${courseId}`);
      } else {
        // Redirect to checkout
        setLocation(`/checkout/${courseId}`);
      }
    } catch (error: any) {
      if (error.message?.includes("Not authenticated")) {
        toast({
          title: "Login Required",
          description: "Please log in to purchase this course",
          variant: "destructive",
        });
        setLocation("/auth");
      } else {
        toast({
          title: "Error",
          description: "Unable to process purchase. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <Button
      onClick={handleBuyNow}
      disabled={isChecking}
      size={size}
      variant={variant}
      className={className}
    >
      {isChecking ? (
        <Loader2 className="w-4 h-4 animate-spin mr-2" />
      ) : (
        <ShoppingCart className="w-4 h-4 mr-2" />
      )}
      {isChecking 
        ? "Processing..." 
        : coursePrice === 0 
          ? "Enroll Free" 
          : `Buy Now $${coursePrice}`
      }
    </Button>
  );
}