
import React from 'react';
import { User, Calendar, CreditCard, Settings, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import NavigationBar from '@/components/NavigationBar';

const Profile = () => {
  const upcomingBookings = [
    {
      id: 1,
      className: 'Morning Vinyasa Flow',
      studio: 'ZenFlow Yoga Studio',
      date: 'Today',
      time: '9:00 AM',
      status: 'confirmed'
    },
    {
      id: 2,
      className: 'High Intensity Spin',
      studio: 'PowerCycle Studio',
      date: 'Tomorrow',
      time: '6:00 PM',
      status: 'confirmed'
    }
  ];

  const recentActivity = [
    {
      id: 1,
      className: 'Pilates Basics',
      studio: 'FlexiFlow Pilates',
      date: 'Yesterday',
      status: 'attended'
    },
    {
      id: 2,
      className: 'Boxing Fundamentals',
      studio: 'Elite Boxing Club',
      date: '2 days ago',
      status: 'attended'
    },
    {
      id: 3,
      className: 'Yoga Flow',
      studio: 'ZenFlow Yoga Studio',
      date: '3 days ago',
      status: 'missed'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Profile</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="text-center">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="h-10 w-10 text-white" />
                </div>
                <CardTitle>John Doe</CardTitle>
                <CardDescription>john.doe@email.com</CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="text-center">
                  <Badge className="bg-gradient-to-r from-purple-600 to-pink-600">
                    Explorer Plan
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Credits Used</span>
                    <span className="text-sm font-medium">5 / 8</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full" style={{width: '62.5%'}}></div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Button variant="outline" className="w-full">
                    <Settings className="h-4 w-4 mr-2" />
                    Account Settings
                  </Button>
                  <Button variant="outline" className="w-full">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Billing & Plans
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Right Column - Bookings & Activity */}
          <div className="lg:col-span-2 space-y-8">
            {/* Upcoming Bookings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Upcoming Bookings
                </CardTitle>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {upcomingBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{booking.className}</h4>
                        <p className="text-sm text-muted-foreground">{booking.studio}</p>
                        <p className="text-sm text-muted-foreground">{booking.date} at {booking.time}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          View QR
                        </Button>
                        <Button size="sm" variant="destructive">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <History className="h-5 w-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{activity.className}</h4>
                        <p className="text-sm text-muted-foreground">{activity.studio}</p>
                        <p className="text-sm text-muted-foreground">{activity.date}</p>
                      </div>
                      <Badge 
                        variant={activity.status === 'attended' ? 'default' : 'destructive'}
                      >
                        {activity.status === 'attended' ? 'Attended' : 'Missed'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
