
import React from 'react';
import NavigationBar from '@/components/NavigationBar';
import PricingPlans from '@/components/PricingPlans';
import HowItWorksDemo from '@/components/HowItWorksDemo';
import AffordablePricing from '@/components/AffordablePricing';

const Plans = () => {
  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-xl text-muted-foreground">
            One subscription, unlimited possibilities. Cancel anytime.
          </p>
        </div>
        
        <PricingPlans />
      </div>

      <HowItWorksDemo />
      
      <AffordablePricing />
      
      {/* FAQ Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Do gyms have capacity limits?</h3>
              <p className="text-muted-foreground">No! Our partner gyms accept unlimited FitAccess members. You'll never be turned away due to capacity - just walk in and work out.</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">How do I access a gym?</h3>
              <p className="text-muted-foreground">Simply open the app, find a nearby gym, generate your QR code, and show it at the front desk. The whole process takes less than 30 seconds.</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Can I change my plan anytime?</h3>
              <p className="text-muted-foreground">Yes! You can upgrade or downgrade your plan at any time. Changes take effect at your next billing cycle.</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">What happens to unused credits?</h3>
              <p className="text-muted-foreground">For Starter and Explorer plans, unused credits roll over to the next month (up to 2x your monthly allowance). Unlimited plan has no credit system.</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Can I freeze my membership?</h3>
              <p className="text-muted-foreground">Yes, you can pause your membership for up to 3 months per year. Perfect for vacations or busy periods.</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Are there any additional fees?</h3>
              <p className="text-muted-foreground">No hidden fees! Some premium studios may have small supplements, but 95% of our partners are included at no extra cost.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Plans;
