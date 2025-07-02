
import React from 'react';
import NavigationBar from '@/components/NavigationBar';
import PricingPlans from '@/components/PricingPlans';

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
        
        {/* FAQ Section */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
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
