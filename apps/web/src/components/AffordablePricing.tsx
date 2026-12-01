
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Zap } from 'lucide-react';

const AffordablePricing = () => {
  const comparison = [
    {
      type: "Traditional Gym",
      price: "$60-120",
      period: "per month",
      limitations: [
        "Single location only",
        "Long-term contracts",
        "Initiation fees ($50-200)",
        "Limited to one city",
        "Cancellation penalties"
      ],
      color: "bg-gray-100"
    },
    {
      type: "FitAccess Global",
      price: "$29-99",
      period: "per month",
      limitations: [
        "Access to every partner venue",
        "No contracts - cancel anytime",
        "No initiation fees",
        "Works in every city we partner in",
        "Pause membership when traveling"
      ],
      color: "bg-gradient-to-br from-purple-50 to-pink-50",
      popular: true
    }
  ];

  return (
    <div className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Why FitAccess is More Affordable</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Traditional gym memberships lock you into expensive contracts. We give you global access for less than the cost of a single local gym.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto mb-12">
          {comparison.map((option, index) => (
            <Card key={index} className={`relative ${option.color} border-2 ${option.popular ? 'border-purple-200' : 'border-gray-200'}`}>
              {option.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600">
                  <Zap className="h-3 w-3 mr-1" />
                  Best Value
                </Badge>
              )}
              
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl">{option.type}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold">{option.price}</span>
                  <span className="text-muted-foreground">/{option.period}</span>
                </div>
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3">
                  {option.limitations.map((item, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <CheckCircle className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
                        option.popular ? 'text-green-500' : 'text-gray-400'
                      }`} />
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
                
                {option.popular && (
                  <Button className="w-full mt-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                    Start Free Trial
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Real Example */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8 max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-center mb-6">Real Example: Sarah's Fitness Journey</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold mb-3 text-red-600">Before FitAccess</h4>
              <ul className="space-y-2 text-sm">
                <li>• Local gym membership: $89/month</li>
                <li>• Initiation fee: $150</li>
                <li>• Yoga studio: $120/month</li>
                <li>• Boxing gym: $99/month</li>
                <li className="font-semibold pt-2 border-t">Total: $458/month + $150 fee</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-3 text-green-600">With FitAccess</h4>
              <ul className="space-y-2 text-sm">
                <li>• FitAccess Unlimited: $99/month</li>
                <li>• Access to partner gyms in her city</li>
                <li>• Works when traveling for business</li>
                <li>• No contracts or hidden fees</li>
                <li className="font-semibold pt-2 border-t text-green-600">Total: $99/month (78% savings!)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AffordablePricing;
