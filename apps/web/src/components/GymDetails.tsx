
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Star, Clock, Phone, Wifi, Car, Users, Dumbbell, ShowerHead, Lock } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';

interface GymDetailsProps {
  studio: {
    id: number;
    name: string;
    category: string;
    rating: number;
    image: string;
    location: string;
    distance: string;
    amenities: string[];
    price: string;
    address: string;
    phone: string;
    hours: string;
    description: string;
    features: string[];
    availableSlots: {
      time: string;
      className: string;
      instructor: string;
      spotsLeft: number;
      duration: string;
      date?: string;
    }[];
    weeklySchedule?: {
      [key: string]: {
        time: string;
        className: string;
        instructor: string;
        spotsLeft: number;
        duration: string;
      }[];
    };
  };
  onClose: () => void;
}

const GymDetails = ({ studio, onClose }: GymDetailsProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [bookedClasses, setBookedClasses] = useState<string[]>([]);

  const getAmenityIcon = (amenity: string) => {
    switch (amenity.toLowerCase()) {
      case 'wifi': return <Wifi className="h-4 w-4" />;
      case 'parking': return <Car className="h-4 w-4" />;
      case 'showers': return <ShowerHead className="h-4 w-4" />;
      case 'lockers': return <Lock className="h-4 w-4" />;
      case 'equipment': return <Dumbbell className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const handleBookClass = (classTime: string, className: string) => {
    const classId = `${classTime}-${className}`;
    if (!bookedClasses.includes(classId)) {
      setBookedClasses([...bookedClasses, classId]);
      // Here you would typically make an API call to book the class
      console.log(`Booked ${className} at ${classTime}`);
    }
  };

  const isClassBooked = (classTime: string, className: string) => {
    const classId = `${classTime}-${className}`;
    return bookedClasses.includes(classId);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getClassesForDate = (date: Date) => {
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    return studio.weeklySchedule?.[dayName] || [];
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg max-w-6xl max-h-[95vh] overflow-y-auto w-full">
        <div className="relative">
          <img
            src={studio.image}
            alt={studio.name}
            className="w-full h-64 object-cover rounded-t-lg"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/90 hover:bg-white"
          >
            ✕
          </Button>
          <div className="absolute bottom-4 left-4">
            <Badge className="bg-white/90 text-primary mb-2">
              {studio.category}
            </Badge>
            <div className="bg-white/90 rounded-full px-3 py-1 flex items-center space-x-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{studio.rating}</span>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">{studio.name}</h1>
              <div className="flex items-center text-muted-foreground space-x-4 mb-2">
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>{studio.location} • {studio.distance}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Phone className="h-4 w-4" />
                  <span>{studio.phone}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">{studio.address}</p>
              <div className="flex items-center space-x-1 text-sm text-muted-foreground mb-4">
                <Clock className="h-4 w-4" />
                <span>{studio.hours}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary mb-2">{studio.price}</div>
            </div>
          </div>

          <p className="text-muted-foreground mb-6">{studio.description}</p>

          <Tabs defaultValue="schedule" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="schedule">Schedule</TabsTrigger>
              <TabsTrigger value="amenities">Amenities</TabsTrigger>
              <TabsTrigger value="today">Today's Classes</TabsTrigger>
            </TabsList>

            <TabsContent value="schedule" className="mt-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">Select Date</h3>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="rounded-md border"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-3">
                    Classes for {formatDate(selectedDate)}
                  </h3>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {getClassesForDate(selectedDate).length > 0 ? (
                      getClassesForDate(selectedDate).map((slot, index) => (
                        <Card key={index} className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium text-lg">{slot.time}</div>
                              <div className="text-sm text-muted-foreground">{slot.className}</div>
                              <div className="text-xs text-muted-foreground">
                                with {slot.instructor} • {slot.duration}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium text-green-600 mb-2">
                                {slot.spotsLeft} spots left
                              </div>
                              <Button 
                                size="sm" 
                                onClick={() => handleBookClass(slot.time, slot.className)}
                                disabled={isClassBooked(slot.time, slot.className)}
                                className={isClassBooked(slot.time, slot.className) ? 'bg-green-600' : ''}
                              >
                                {isClassBooked(slot.time, slot.className) ? 'Booked ✓' : 'Book'}
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        No classes scheduled for this date
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="amenities" className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Amenities & Features</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {studio.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg">
                    {getAmenityIcon(feature)}
                    <span className="text-sm font-medium">{feature}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="today" className="mt-6">
              <h3 className="text-lg font-semibold mb-3">Today's Available Classes</h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {studio.availableSlots.map((slot, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-lg">{slot.time}</div>
                        <div className="text-sm text-muted-foreground">{slot.className}</div>
                        <div className="text-xs text-muted-foreground">
                          with {slot.instructor} • {slot.duration}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-green-600 mb-2">
                          {slot.spotsLeft} spots left
                        </div>
                        <Button 
                          size="sm"
                          onClick={() => handleBookClass(slot.time, slot.className)}
                          disabled={isClassBooked(slot.time, slot.className)}
                          className={isClassBooked(slot.time, slot.className) ? 'bg-green-600' : ''}
                        >
                          {isClassBooked(slot.time, slot.className) ? 'Booked ✓' : 'Book'}
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6 pt-6 border-t">
            <div className="flex space-x-4">
              <Button size="lg" className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                Join This Gym
              </Button>
              <Button variant="outline" size="lg">
                Add to Favorites
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GymDetails;
