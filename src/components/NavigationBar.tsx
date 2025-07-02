
import React from 'react';
import { Button } from '@/components/ui/button';
import { User } from 'lucide-react';

const NavigationBar = () => {
  return (
    <nav className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              FitAccess
            </h1>
            <div className="hidden md:flex space-x-6">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Studios
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Classes
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                Plans
              </a>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm">
              Sign In
            </Button>
            <Button size="sm" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              Get Started
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavigationBar;
