
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle } from 'lucide-react';

const PricingPlans = () => {
  const plans = [
    {
      name: 'Starter',
      price: 29,
      period: 'month',
      description: 'Perfect for occasional workouts',
      sessions: '4 sessions',
      popular: false,
      features: [
        '4 studio visits per month',
        'Access to 1000+ studios',
        'Mobile app access',
        'Basic customer support',
        'Class booking up to 24hrs ahead'
      ]
    },
    {
      name: 'Explorer',
      price: 59,
      period: 'month',
      description: 'Great for regular fitness enthusiasts',
      sessions: '8 sessions',
      popular: true,
      features: [
        '8 studio visits per month',
        'Access to 1000+ studios',
        'Mobile app access',
        'Priority customer support',
        'Class booking up to 7 days ahead',
        'Guest pass (1 per month)'
      ]
    },
    {
      name: 'Unlimited',
      price: 99,
      period: 'month',
      description: 'For the ultimate fitness lifestyle',
      sessions: 'Unlimited',
      popular: false,
      features: [
        'Unlimited studio visits',
        'Access to 1000+ studios worldwide',
        'Mobile app access',
        '24/7 premium support',
        'Class booking up to 30 days ahead',
        'Guest passes (3 per month)',
        'Exclusive workshops & events',
        'Personal workout analytics'
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
      {plans.map((plan) => (
        <Card 
          key={plan.name} 
          className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl ${
            plan.popular ? 'border-primary ring-2 ring-primary/20 scale-105' : 'hover:scale-102'
          }`}
        >
          {plan.popular && (
            <Badge className="absolute top-4 right-4 bg-gradient-to-r from-purple-600 to-pink-600">
              Most Popular
            </Badge>
          )}
          
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
            <CardDescription className="text-base">{plan.description}</CardDescription>
            <div className="mt-4">
              <span className="text-4xl font-bold">${plan.price}</span>
              <span className="text-muted-foreground">/{plan.period}</span>
            </div>
            <div className="text-primary font-semibold">{plan.sessions}</div>
          </CardHeader>
          
          <CardContent>
            <ul className="space-y-3 mb-8">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
            
            <Button 
              className={`w-full py-3 ${
                plan.popular 
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700' 
                  : ''
              }`}
              variant={plan.popular ? 'default' : 'outline'}
            >
              {plan.popular ? 'Start Free Trial' : 'Choose Plan'}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default PricingPlans;
