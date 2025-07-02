
import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import StudioCard from '@/components/StudioCard';
import NavigationBar from '@/components/NavigationBar';

const Studios = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = ['All', 'Yoga', 'Spin', 'MMA', 'Zumba', 'Gym', 'Pilates', 'Boxing'];

  const allStudios = [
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
    },
    {
      id: 4,
      name: 'FlexiFlow Pilates',
      category: 'Pilates',
      rating: 4.6,
      image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      location: 'Westside',
      distance: '1.8 km',
      nextClass: '9:00 AM',
      amenities: ['Equipment', 'Parking', 'AC'],
      price: 'Included in plan'
    },
    {
      id: 5,
      name: 'Elite Boxing Club',
      category: 'Boxing',
      rating: 4.5,
      image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      location: 'East End',
      distance: '2.5 km',
      nextClass: '7:00 PM',
      amenities: ['Gloves', 'Showers', 'Lockers'],
      price: 'Included in plan'
    },
    {
      id: 6,
      name: 'Zumba Zone',
      category: 'Zumba',
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      location: 'Central',
      distance: '1.0 km',
      nextClass: '6:30 PM',
      amenities: ['Sound System', 'AC', 'Water'],
      price: 'Included in plan'
    }
  ];

  const filteredStudios = allStudios.filter(studio => {
    const matchesCategory = selectedCategory === 'All' || studio.category === selectedCategory;
    const matchesSearch = studio.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         studio.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Discover Studios</h1>
        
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
        <div className="flex flex-wrap gap-2 mb-8">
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

        {/* Studios Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudios.map((studio) => (
            <StudioCard key={studio.id} studio={studio} />
          ))}
        </div>

        {filteredStudios.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No studios found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Studios;
