
import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Users, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import NavigationBar from '@/components/NavigationBar';

const Classes = () => {
  const [selectedDate, setSelectedDate] = useState('today');
  const [bookedClasses, setBookedClasses] = useState<number[]>([]);
  const { toast } = useToast();
  const navigate = useNavigate();

  const upcomingClasses = [
    {
      id: 1,
      name: 'Morning Vinyasa Flow',
      studio: 'ZenFlow Yoga Studio',
      time: '9:00 AM',
      duration: '60 min',
      instructor: 'Sarah Johnson',
      level: 'Beginner',
      spotsLeft: 8,
      totalSpots: 15,
      category: 'Yoga',
      date: 'Today'
    },
    {
      id: 2,
      name: 'High Intensity Spin',
      studio: 'PowerCycle Studio',
      time: '6:00 PM',
      duration: '45 min',
      instructor: 'Mike Chen',
      level: 'Intermediate',
      spotsLeft: 3,
      totalSpots: 20,
      category: 'Spin',
      date: 'Today'
    },
    {
      id: 3,
      name: 'MMA Fundamentals',
      studio: 'Iron Temple MMA',
      time: '7:30 PM',
      duration: '90 min',
      instructor: 'Alex Rodriguez',
      level: 'Beginner',
      spotsLeft: 12,
      totalSpots: 16,
      category: 'MMA',
      date: 'Today'
    },
    {
      id: 4,
      name: 'Dance Cardio Blast',
      studio: 'Zumba Zone',
      time: '10:00 AM',
      duration: '50 min',
      instructor: 'Maria Santos',
      level: 'All Levels',
      spotsLeft: 15,
      totalSpots: 25,
      category: 'Zumba',
      date: 'Tomorrow'
    },
    {
      id: 5,
      name: 'Core Pilates',
      studio: 'FlexiFlow Pilates',
      time: '8:00 AM',
      duration: '55 min',
      instructor: 'Emma Wilson',
      level: 'Intermediate',
      spotsLeft: 6,
      totalSpots: 12,
      category: 'Pilates',
      date: 'Tomorrow'
    }
  ];

  const handleBookClass = (classId: number, className: string) => {
    if (bookedClasses.includes(classId)) {
      toast({
        title: "Already Booked",
        description: "You've already booked this class. Check your QR codes!",
      });
      return;
    }

    setBookedClasses(prev => [...prev, classId]);
    
    toast({
      title: "Class Booked Successfully! 🎉",
      description: `${className} has been added to your schedule. Your QR code is ready!`,
    });

    // Auto-navigate to QR tab after successful booking
    setTimeout(() => {
      navigate('/qr-codes');
    }, 2000);
  };

  const isBooked = (classId: number) => bookedClasses.includes(classId);

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Upcoming Classes</h1>
          <Button
            onClick={() => navigate('/qr-codes')}
            variant="outline"
            className="flex items-center gap-2"
          >
            <QrCode className="h-4 w-4" />
            My QR Codes
          </Button>
        </div>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex gap-2">
            <Button
              variant={selectedDate === 'today' ? 'default' : 'outline'}
              onClick={() => setSelectedDate('today')}
            >
              Today
            </Button>
            <Button
              variant={selectedDate === 'tomorrow' ? 'default' : 'outline'}
              onClick={() => setSelectedDate('tomorrow')}
            >
              Tomorrow
            </Button>
            <Button
              variant={selectedDate === 'week' ? 'default' : 'outline'}
              onClick={() => setSelectedDate('week')}
            >
              This Week
            </Button>
          </div>
        </div>

        {/* Classes List */}
        <div className="space-y-4">
          {upcomingClasses.map((classItem) => (
            <Card key={classItem.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{classItem.name}</CardTitle>
                    <CardDescription className="text-base mt-1">
                      {classItem.studio}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="secondary">{classItem.category}</Badge>
                    {isBooked(classItem.id) && (
                      <Badge className="bg-green-500">Booked ✓</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{classItem.time} ({classItem.duration})</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{classItem.spotsLeft} spots left</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">Instructor: {classItem.instructor}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{classItem.level}</Badge>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    {classItem.spotsLeft}/{classItem.totalSpots} spots available
                  </div>
                  <Button 
                    onClick={() => handleBookClass(classItem.id, classItem.name)}
                    disabled={isBooked(classItem.id)}
                    className={`${
                      isBooked(classItem.id) 
                        ? 'bg-green-500 hover:bg-green-600' 
                        : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                    }`}
                  >
                    {isBooked(classItem.id) ? 'Booked ✓' : 'Book Class'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Classes;
