
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Star, Clock, Users, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import StudioCard from '@/components/StudioCard';
import PricingPlans from '@/components/PricingPlans';
import HeroSection from '@/components/HeroSection';
import NavigationBar from '@/components/NavigationBar';

const Index = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Yoga', 'Spin', 'MMA', 'Zumba', 'Gym', 'Pilates', 'Boxing'];

  const featuredStudios = [
    {
      id: 1,
      name: 'ZenFlow Yoga Studio',
      category: 'Yoga',
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1506629905607-ce155debf49d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      location: 'Downtown',
      distance: '0.5 km',
      nextClass: '6:00 PM',
      amenities: ['Mats Provided', 'Showers', 'Parking'],
      price: 'Included in plan'
    },
    {
      id: 2,
      name: 'PowerCycle Studio',
      category: 'Spin',
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      location: 'Midtown',
      distance: '1.2 km',
      nextClass: '7:30 PM',
      amenities: ['Towels', 'Water', 'Lockers'],
      price: 'Included in plan'
    },
    {
      id: 3,
      name: 'Iron Temple MMA',
      category: 'MMA',
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1549476464-37392f717541?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      location: 'Sports District',
      distance: '2.1 km',
      nextClass: '8:00 PM',
      amenities: ['Equipment', 'Showers', 'Coaching'],
      price: 'Included in plan'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <HeroSection />

      {/* Search & Filter Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Discover Studios Near You</h2>
          
          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search for studios, classes, or locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 py-6 text-lg"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-8 justify-center">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className="rounded-full"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {/* Featured Studios */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {featuredStudios.map((studio) => (
            <StudioCard key={studio.id} studio={studio} />
          ))}
        </div>

        <div className="text-center">
          <Link to="/studios">
            <Button size="lg" variant="outline" className="px-8">
              View All Studios
            </Button>
          </Link>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="bg-muted/50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">Choose Your Plan</h2>
          <p className="text-xl text-muted-foreground text-center mb-12">
            One subscription, unlimited possibilities
          </p>
          <PricingPlans />
        </div>
      </div>

      {/* How It Works */}
      <div className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How FitAccess Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Discover</h3>
            <p className="text-muted-foreground">
              Find studios and classes that match your preferences and location
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Book</h3>
            <p className="text-muted-foreground">
              Reserve your spot instantly and get your unique QR code
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Work Out</h3>
            <p className="text-muted-foreground">
              Show your QR code at the studio and enjoy your workout
            </p>
          </div>
        </div>
      </div>

      {/* Partner Portal CTA */}
      <div className="py-16" style={{ backgroundColor: "#0f172a" }}>
        <div className="container mx-auto px-4 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-600/20 mb-6">
            <MapPin className="h-8 w-8 text-indigo-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">Are you a gym partner?</h2>
          <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
            Use the Partner Portal to verify member QR codes and manage check-ins at your venue.
          </p>
          <Link to="/dashboard">
            <Button
              size="lg"
              className="px-10 py-6 text-lg font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              Open Partner Portal
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-muted py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4">FitAccess</h3>
            <p className="text-muted-foreground mb-4">
              Your gateway to unlimited fitness experiences
            </p>
            <div className="flex justify-center space-x-6">
              <a href="#" className="text-muted-foreground hover:text-primary">About</a>
              <a href="#" className="text-muted-foreground hover:text-primary">Contact</a>
              <a href="#" className="text-muted-foreground hover:text-primary">Support</a>
              <a href="#" className="text-muted-foreground hover:text-primary">Privacy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
