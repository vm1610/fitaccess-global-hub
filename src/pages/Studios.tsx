import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import StudioCard from '@/components/StudioCard';
import GymDetails from '@/components/GymDetails';
import NavigationBar from '@/components/NavigationBar';

const Studios = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStudio, setSelectedStudio] = useState(null);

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
      price: 'Included in plan',
      address: '123 Wellness Street, Downtown District, City 12345',
      phone: '+1 (555) 123-4567',
      hours: 'Mon-Sun: 5:00 AM - 10:00 PM',
      description: 'A tranquil yoga studio focusing on mindfulness and flexibility. Our experienced instructors guide you through various yoga styles from gentle Hatha to dynamic Vinyasa flow.',
      features: ['Mats Provided', 'Showers', 'Parking', 'WiFi', 'Lockers', 'Air Conditioning'],
      availableSlots: [
        { time: '6:00 PM', className: 'Vinyasa Flow', instructor: 'Sarah Johnson', spotsLeft: 8, duration: '60 min' },
        { time: '7:30 PM', className: 'Gentle Hatha', instructor: 'Michael Chen', spotsLeft: 12, duration: '75 min' },
        { time: '9:00 PM', className: 'Restorative Yoga', instructor: 'Emma Wilson', spotsLeft: 5, duration: '90 min' }
      ],
      weeklySchedule: {
        'Monday': [
          { time: '6:00 AM', className: 'Morning Flow', instructor: 'Sarah Johnson', spotsLeft: 15, duration: '60 min' },
          { time: '12:00 PM', className: 'Lunch Break Yoga', instructor: 'Michael Chen', spotsLeft: 10, duration: '45 min' },
          { time: '6:00 PM', className: 'Vinyasa Flow', instructor: 'Sarah Johnson', spotsLeft: 8, duration: '60 min' },
          { time: '7:30 PM', className: 'Gentle Hatha', instructor: 'Emma Wilson', spotsLeft: 12, duration: '75 min' }
        ],
        'Tuesday': [
          { time: '7:00 AM', className: 'Power Yoga', instructor: 'Michael Chen', spotsLeft: 12, duration: '75 min' },
          { time: '6:30 PM', className: 'Beginner Friendly', instructor: 'Sarah Johnson', spotsLeft: 18, duration: '60 min' },
          { time: '8:00 PM', className: 'Yin Yoga', instructor: 'Emma Wilson', spotsLeft: 8, duration: '90 min' }
        ],
        'Wednesday': [
          { time: '6:00 AM', className: 'Morning Flow', instructor: 'Sarah Johnson', spotsLeft: 15, duration: '60 min' },
          { time: '12:00 PM', className: 'Lunch Break Yoga', instructor: 'Michael Chen', spotsLeft: 10, duration: '45 min' },
          { time: '6:00 PM', className: 'Hot Yoga', instructor: 'Emma Wilson', spotsLeft: 6, duration: '90 min' },
          { time: '7:45 PM', className: 'Meditation & Stretch', instructor: 'Sarah Johnson', spotsLeft: 20, duration: '45 min' }
        ],
        'Thursday': [
          { time: '7:00 AM', className: 'Power Yoga', instructor: 'Michael Chen', spotsLeft: 12, duration: '75 min' },
          { time: '6:30 PM', className: 'Vinyasa Flow', instructor: 'Sarah Johnson', spotsLeft: 8, duration: '60 min' },
          { time: '8:00 PM', className: 'Restorative Yoga', instructor: 'Emma Wilson', spotsLeft: 14, duration: '75 min' }
        ],
        'Friday': [
          { time: '6:00 AM', className: 'Wake Up Flow', instructor: 'Sarah Johnson', spotsLeft: 10, duration: '60 min' },
          { time: '7:00 PM', className: 'Weekend Prep Flow', instructor: 'Michael Chen', spotsLeft: 15, duration: '75 min' }
        ],
        'Saturday': [
          { time: '8:00 AM', className: 'Saturday Morning Flow', instructor: 'Sarah Johnson', spotsLeft: 20, duration: '90 min' },
          { time: '10:00 AM', className: 'Gentle Hatha', instructor: 'Emma Wilson', spotsLeft: 18, duration: '75 min' },
          { time: '4:00 PM', className: 'Weekend Warrior', instructor: 'Michael Chen', spotsLeft: 12, duration: '60 min' }
        ],
        'Sunday': [
          { time: '9:00 AM', className: 'Sunday Slow Flow', instructor: 'Emma Wilson', spotsLeft: 16, duration: '75 min' },
          { time: '6:00 PM', className: 'Week Reset Yoga', instructor: 'Sarah Johnson', spotsLeft: 14, duration: '60 min' }
        ]
      }
    },
    {
      id: 2,
      name: 'Fit4Less',
      category: 'Gym',
      rating: 4.6,
      image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      location: 'Central Plaza',
      distance: '0.8 km',
      nextClass: '5:30 PM',
      amenities: ['Free Weights', 'Cardio Machines', 'Lockers', 'Showers'],
      price: 'Included in plan',
      address: '789 Fitness Boulevard, Central Plaza, City 12345',
      phone: '+1 (555) 987-6543',
      hours: '24/7 Access Available',
      description: 'Your neighborhood gym with everything you need to stay fit. From state-of-the-art equipment to group fitness classes, we provide an affordable and welcoming environment for all fitness levels.',
      features: ['Free Weights', 'Cardio Machines', 'Lockers', 'Showers', 'WiFi', 'Parking', 'Air Conditioning', 'Personal Training'],
      availableSlots: [
        { time: '5:30 PM', className: 'HIIT Training', instructor: 'Jake Miller', spotsLeft: 12, duration: '45 min' },
        { time: '6:30 PM', className: 'Strength & Conditioning', instructor: 'Lisa Torres', spotsLeft: 8, duration: '60 min' },
        { time: '7:30 PM', className: 'Cardio Blast', instructor: 'Marcus Johnson', spotsLeft: 15, duration: '45 min' }
      ],
      weeklySchedule: {
        'Monday': [
          { time: '6:00 AM', className: 'Morning HIIT', instructor: 'Jake Miller', spotsLeft: 15, duration: '45 min' },
          { time: '12:00 PM', className: 'Lunch Pump', instructor: 'Lisa Torres', spotsLeft: 10, duration: '30 min' },
          { time: '5:30 PM', className: 'HIIT Training', instructor: 'Jake Miller', spotsLeft: 12, duration: '45 min' },
          { time: '6:30 PM', className: 'Strength & Conditioning', instructor: 'Lisa Torres', spotsLeft: 8, duration: '60 min' },
          { time: '7:30 PM', className: 'Cardio Blast', instructor: 'Marcus Johnson', spotsLeft: 15, duration: '45 min' }
        ],
        'Tuesday': [
          { time: '7:00 AM', className: 'Full Body Workout', instructor: 'Lisa Torres', spotsLeft: 12, duration: '60 min' },
          { time: '12:30 PM', className: 'Express Cardio', instructor: 'Marcus Johnson', spotsLeft: 18, duration: '30 min' },
          { time: '6:00 PM', className: 'Functional Training', instructor: 'Jake Miller', spotsLeft: 10, duration: '45 min' },
          { time: '7:15 PM', className: 'Core & Abs', instructor: 'Lisa Torres', spotsLeft: 16, duration: '30 min' }
        ],
        'Wednesday': [
          { time: '6:00 AM', className: 'Morning HIIT', instructor: 'Jake Miller', spotsLeft: 15, duration: '45 min' },
          { time: '12:00 PM', className: 'Lunch Pump', instructor: 'Lisa Torres', spotsLeft: 10, duration: '30 min' },
          { time: '5:30 PM', className: 'Boot Camp', instructor: 'Marcus Johnson', spotsLeft: 14, duration: '60 min' },
          { time: '6:45 PM', className: 'Upper Body Focus', instructor: 'Jake Miller', spotsLeft: 12, duration: '45 min' }
        ],
        'Thursday': [
          { time: '7:00 AM', className: 'Full Body Workout', instructor: 'Lisa Torres', spotsLeft: 12, duration: '60 min' },
          { time: '12:30 PM', className: 'Express Cardio', instructor: 'Marcus Johnson', spotsLeft: 18, duration: '30 min' },
          { time: '6:00 PM', className: 'Lower Body Blast', instructor: 'Jake Miller', spotsLeft: 8, duration: '45 min' },
          { time: '7:15 PM', className: 'Flexibility & Mobility', instructor: 'Lisa Torres', spotsLeft: 20, duration: '45 min' }
        ],
        'Friday': [
          { time: '6:00 AM', className: 'TGIF Cardio', instructor: 'Marcus Johnson', spotsLeft: 16, duration: '45 min' },
          { time: '12:00 PM', className: 'Lunch Special', instructor: 'Jake Miller', spotsLeft: 12, duration: '30 min' },
          { time: '6:00 PM', className: 'Weekend Warrior Prep', instructor: 'Lisa Torres', spotsLeft: 14, duration: '60 min' }
        ],
        'Saturday': [
          { time: '8:00 AM', className: 'Saturday Morning Boot Camp', instructor: 'Jake Miller', spotsLeft: 20, duration: '60 min' },
          { time: '10:00 AM', className: 'Family Fitness', instructor: 'Lisa Torres', spotsLeft: 25, duration: '45 min' },
          { time: '4:00 PM', className: 'Weekend Warriors', instructor: 'Marcus Johnson', spotsLeft: 18, duration: '75 min' }
        ],
        'Sunday': [
          { time: '9:00 AM', className: 'Sunday Sweat', instructor: 'Marcus Johnson', spotsLeft: 16, duration: '45 min' },
          { time: '11:00 AM', className: 'Recovery & Stretch', instructor: 'Lisa Torres', spotsLeft: 22, duration: '60 min' },
          { time: '5:00 PM', className: 'Week Prep Workout', instructor: 'Jake Miller', spotsLeft: 14, duration: '45 min' }
        ]
      }
    },
    {
      id: 3,
      name: 'PowerCycle Studio',
      category: 'Spin',
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      location: 'Midtown',
      distance: '1.2 km',
      nextClass: '7:30 PM',
      amenities: ['Towels', 'Water', 'Lockers'],
      price: 'Included in plan',
      address: '456 Energy Avenue, Midtown Plaza, City 12345',
      phone: '+1 (555) 234-5678',
      hours: 'Mon-Fri: 5:30 AM - 9:00 PM, Sat-Sun: 7:00 AM - 8:00 PM',
      description: 'High-energy spin classes with premium bikes and immersive lighting. Get your cardio fix with our motivating instructors and heart-pumping playlists.',
      features: ['Premium Bikes', 'Towels', 'Water', 'Sound System', 'Lockers', 'Showers'],
      availableSlots: [
        { time: '7:30 PM', className: 'HIIT Cycle', instructor: 'Alex Rodriguez', spotsLeft: 3, duration: '45 min' },
        { time: '8:30 PM', className: 'Endurance Ride', instructor: 'Jessica Lee', spotsLeft: 7, duration: '60 min' }
      ]
    },
    {
      id: 4,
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
      id: 5,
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
      id: 6,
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
      id: 7,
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

  const handleStudioClick = (studio) => {
    setSelectedStudio(studio);
  };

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
            <div key={studio.id} onClick={() => handleStudioClick(studio)}>
              <StudioCard studio={studio} />
            </div>
          ))}
        </div>

        {filteredStudios.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No studios found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Detailed Studio View */}
      {selectedStudio && (
        <GymDetails 
          studio={selectedStudio} 
          onClose={() => setSelectedStudio(null)} 
        />
      )}
    </div>
  );
};

export default Studios;
