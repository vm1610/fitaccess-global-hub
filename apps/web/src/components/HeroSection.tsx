
import React from 'react';
import { Button } from '@/components/ui/button';
import { MapPin, Calendar, QrCode } from 'lucide-react';

const HeroSection = () => {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-purple-700 to-pink-600 text-white">
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative container mx-auto px-4 py-24">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Your Fitness Journey,
            <br />
            <span className="text-yellow-300">Unlimited Access</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-purple-100">
            One subscription to access thousands of fitness studios worldwide.
            <br />
            Discover, book, and workout wherever you are.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100 px-8 py-6 text-lg font-semibold">
              Start Free Trial
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-purple-600 px-8 py-6 text-lg font-semibold">
              View Plans
            </Button>
          </div>

          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <MapPin className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Global Access</h3>
              <p className="text-purple-100">Access partner studios in over 50 cities worldwide</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <Calendar className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Flexible Booking</h3>
              <p className="text-purple-100">Book classes instantly or schedule for later</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <QrCode className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Easy Check-in</h3>
              <p className="text-purple-100">QR code check-in at all partner locations</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute top-1/4 -right-20 w-40 h-40 bg-white/10 rounded-full blur-xl" />
      <div className="absolute bottom-1/4 -left-20 w-60 h-60 bg-pink-400/20 rounded-full blur-xl" />
    </div>
  );
};

export default HeroSection;
