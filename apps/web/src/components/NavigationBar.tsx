
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { User, QrCode, LayoutDashboard } from 'lucide-react';

const NavigationBar = () => {
  const location = useLocation();
  
  const isActive = (path: string) => location.pathname === path;
  
  return (
    <nav className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                FitAccess
              </h1>
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link 
                to="/studios" 
                className={`transition-colors ${
                  isActive('/studios') 
                    ? 'text-primary font-medium' 
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                Studios
              </Link>
              <Link 
                to="/classes" 
                className={`transition-colors ${
                  isActive('/classes') 
                    ? 'text-primary font-medium' 
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                Classes
              </Link>
              <Link 
                to="/qr-codes" 
                className={`transition-colors ${
                  isActive('/qr-codes') 
                    ? 'text-primary font-medium' 
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                QR Codes
              </Link>
              <Link 
                to="/plans" 
                className={`transition-colors ${
                  isActive('/plans') 
                    ? 'text-primary font-medium' 
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                Plans
              </Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Link to="/qr-codes">
              <Button variant="ghost" size="sm">
                <QrCode className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">My QR</span>
              </Button>
            </Link>
            <Link to="/profile">
              <Button variant="ghost" size="sm">
                <User className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Profile</span>
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="outline" size="sm" className="border-slate-600 text-slate-700 hover:bg-slate-100">
                <LayoutDashboard className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Partner Portal</span>
              </Button>
            </Link>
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
