
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Star, Clock, Users, ChevronRight } from 'lucide-react';

interface Studio {
  id: number;
  name: string;
  category: string;
  rating: number;
  image: string;
  location: string;
  distance: string;
  nextClass: string;
  amenities: string[];
  price: string;
}

interface StudioCardProps {
  studio: Studio;
}

const StudioCard = ({ studio }: StudioCardProps) => {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group cursor-pointer border-2 hover:border-primary/20">
      <div className="relative">
        <img
          src={studio.image}
          alt={studio.name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <Badge className="absolute top-3 left-3 bg-white/90 text-primary">
          {studio.category}
        </Badge>
        <div className="absolute top-3 right-3 bg-white/90 rounded-full px-2 py-1 flex items-center space-x-1">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-medium">{studio.rating}</span>
        </div>
        <div className="absolute bottom-3 right-3 bg-primary/80 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <ChevronRight className="h-4 w-4" />
        </div>
      </div>
      
      <CardHeader className="pb-3">
        <CardTitle className="text-lg group-hover:text-primary transition-colors">
          {studio.name}
        </CardTitle>
        <div className="flex items-center text-sm text-muted-foreground space-x-4">
          <div className="flex items-center space-x-1">
            <MapPin className="h-3 w-3" />
            <span>{studio.location} • {studio.distance}</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-1 text-sm">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span>Next class: {studio.nextClass}</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1 mb-4">
          {studio.amenities.slice(0, 3).map((amenity) => (
            <Badge key={amenity} variant="secondary" className="text-xs">
              {amenity}
            </Badge>
          ))}
        </div>
        
        <div className="flex items-center justify-between">
          <span className="font-semibold text-primary">{studio.price}</span>
          <div className="text-sm text-muted-foreground group-hover:text-primary transition-colors">
            Click for details →
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StudioCard;
