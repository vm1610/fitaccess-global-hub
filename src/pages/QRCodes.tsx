
import React, { useState, useEffect } from 'react';
import { QrCode, RefreshCw, Clock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import NavigationBar from '@/components/NavigationBar';

const QRCodes = () => {
  const [currentQR, setCurrentQR] = useState('FitAccess-User-12345-' + Date.now());
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Mock booked classes - in real app this would come from state/database
  const bookedClasses = [
    {
      id: 1,
      name: 'Morning Vinyasa Flow',
      studio: 'ZenFlow Yoga Studio',
      time: '9:00 AM',
      date: 'Today',
      qrCode: 'FitAccess-Class-1-' + Date.now()
    },
    {
      id: 2,
      name: 'High Intensity Spin',
      studio: 'PowerCycle Studio',
      time: '6:00 PM',
      date: 'Today',
      qrCode: 'FitAccess-Class-2-' + Date.now()
    }
  ];

  const refreshQR = () => {
    setCurrentQR('FitAccess-User-12345-' + Date.now());
    setLastUpdated(new Date());
  };

  // Auto-refresh QR every 5 minutes for security
  useEffect(() => {
    const interval = setInterval(refreshQR, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Simple QR code placeholder - in real app you'd use a QR library
  const QRPlaceholder = ({ code, size = 200 }: { code: string; size?: number }) => (
    <div 
      className="bg-black flex items-center justify-center text-white text-xs p-2 font-mono"
      style={{ width: size, height: size }}
    >
      <div className="text-center">
        <QrCode className="h-8 w-8 mx-auto mb-2" />
        <div className="break-all">{code.slice(-12)}</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <NavigationBar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Your QR Codes</h1>
          <p className="text-muted-foreground">
            Show your QR code at any partner gym or studio for instant access
          </p>
        </div>

        {/* Main Dynamic QR Code */}
        <div className="max-w-md mx-auto mb-8">
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="flex items-center justify-center gap-2">
                <QrCode className="h-5 w-5" />
                Universal Access Code
              </CardTitle>
              <CardDescription>
                Works at all partner locations worldwide
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                <QRPlaceholder code={currentQR} />
              </div>
              
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </p>
                <Button 
                  onClick={refreshQR}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Code
                </Button>
              </div>
              
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-xs text-muted-foreground">
                  💡 This code auto-refreshes every 5 minutes for security
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Booked Classes */}
        {bookedClasses.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-center">Your Booked Classes</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bookedClasses.map((classItem) => (
                <Card key={classItem.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{classItem.name}</CardTitle>
                        <CardDescription>{classItem.studio}</CardDescription>
                      </div>
                      <Badge className="bg-green-500">Booked</Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {classItem.date} at {classItem.time}
                      </div>
                    </div>
                    
                    <div className="flex justify-center">
                      <QRPlaceholder code={classItem.qrCode} size={150} />
                    </div>
                    
                    <p className="text-xs text-center text-muted-foreground">
                      Show this code 15 minutes before class
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="max-w-2xl mx-auto mt-12">
          <Card>
            <CardHeader>
              <CardTitle>How to Use Your QR Codes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">1</div>
                <p className="text-sm">Arrive at any partner gym or studio</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">2</div>
                <p className="text-sm">Open this app and show your QR code</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">3</div>
                <p className="text-sm">Front desk scans your code - you're in!</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default QRCodes;
