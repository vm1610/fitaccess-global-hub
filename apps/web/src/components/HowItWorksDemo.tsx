
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, MapPin, CheckCircle, Clock, Users } from 'lucide-react';

const HowItWorksDemo = () => {
  const [currentStep, setCurrentStep] = useState(1);

  const steps = [
    {
      id: 1,
      title: "Find a Gym Near You",
      description: "Search thousands of partner gyms worldwide",
      action: "Search Gyms",
      icon: <MapPin className="h-6 w-6" />,
      demoContent: (
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <h4 className="font-semibold">PowerFit Gym Downtown</h4>
              <p className="text-sm text-gray-600">0.3 km away • Open 24/7</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Badge variant="secondary">Unlimited Access</Badge>
            <Badge variant="secondary">No Booking Required</Badge>
          </div>
        </div>
      )
    },
    {
      id: 2,
      title: "Get Your Access Code",
      description: "Instant QR code for gym entry",
      action: "Generate Code",
      icon: <QrCode className="h-6 w-6" />,
      demoContent: (
        <div className="bg-gray-50 p-4 rounded-lg text-center">
          <div className="w-32 h-32 bg-white border-2 border-dashed border-gray-300 rounded-lg mx-auto mb-3 flex items-center justify-center">
            <QrCode className="h-16 w-16 text-gray-400" />
          </div>
          <p className="text-sm font-medium">Your Access Code</p>
          <p className="text-xs text-gray-600">Valid for 24 hours</p>
        </div>
      )
    },
    {
      id: 3,
      title: "Walk In & Work Out",
      description: "Show your code and start your workout",
      action: "Check In",
      icon: <CheckCircle className="h-6 w-6" />,
      demoContent: (
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center space-x-3 mb-3">
            <CheckCircle className="h-8 w-8 text-green-500" />
            <div>
              <h4 className="font-semibold text-green-800">Welcome to PowerFit!</h4>
              <p className="text-sm text-green-600">Access granted • Enjoy your workout</p>
            </div>
          </div>
          <div className="text-xs text-green-600">
            <Clock className="h-3 w-3 inline mr-1" />
            Checked in at 10:30 AM
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">See How Simple It Is</h2>
          <p className="text-xl text-muted-foreground">
            From finding a gym to working out - it takes less than 2 minutes
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Step Navigation */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-4">
              {steps.map((step) => (
                <Button
                  key={step.id}
                  variant={currentStep === step.id ? "default" : "outline"}
                  onClick={() => setCurrentStep(step.id)}
                  className="flex items-center space-x-2"
                >
                  {step.icon}
                  <span className="hidden sm:inline">Step {step.id}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Current Step Demo */}
          <Card className="max-w-2xl mx-auto">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                {steps[currentStep - 1].icon}
              </div>
              <CardTitle className="text-2xl">{steps[currentStep - 1].title}</CardTitle>
              <CardDescription className="text-lg">
                {steps[currentStep - 1].description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {steps[currentStep - 1].demoContent}
              <div className="mt-6 text-center">
                <Button 
                  size="lg"
                  onClick={() => setCurrentStep(currentStep < 3 ? currentStep + 1 : 1)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  {currentStep < 3 ? 'Next Step' : 'Start Over'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Key Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">No Capacity Limits</h3>
              <p className="text-sm text-muted-foreground">
                Gyms accept unlimited members - no "gym is full" messages
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">Instant Access</h3>
              <p className="text-sm text-muted-foreground">
                Get your gym pass in seconds, no advance booking needed
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <MapPin className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">Global Access</h3>
              <p className="text-sm text-muted-foreground">
                One membership works at partner gyms wherever you travel
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowItWorksDemo;
