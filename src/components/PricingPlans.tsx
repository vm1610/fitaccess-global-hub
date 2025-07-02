
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle } from 'lucide-react';

const PricingPlans = () => {
  const plans = [
    {
      name: 'Starter',
      price: 19,
      period: 'month',
      description: 'Perfect for light fitness routines',
      sessions: '8 visits',
      popular: false,
      features: [
        '8 gym visits per month',
        'Access to 10,000+ gyms worldwide',
        'Mobile app with QR access',
        'Basic customer support',
        'Class booking up to 24hrs ahead'
      ]
    },
    {
      name: 'Regular',
      price: 39,
      period: 'month',
      description: 'Ideal for consistent gym-goers',
      sessions: '27 visits',
      popular: true,
      features: [
        '27 gym visits per month',
        'Access to 10,000+ gyms worldwide',
        'Dynamic QR code system',
        'Priority customer support',
        'Class booking up to 7 days ahead',
        'Guest pass (2 per month)',
        'Workout tracking & analytics'
      ]
    },
    {
      name: 'Unlimited',
      price: 79,
      period: 'month',
      description: 'For the ultimate fitness lifestyle',
      sessions: 'Unlimited',
      popular: false,
      features: [
        'Unlimited gym visits',
        'Access to 10,000+ gyms worldwide',
        'Premium QR code features',
        '24/7 premium support',
        'Class booking up to 30 days ahead',
        'Guest passes (5 per month)',
        'Exclusive workshops & events',
        'Personal trainer consultations',
        'Advanced workout analytics'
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
