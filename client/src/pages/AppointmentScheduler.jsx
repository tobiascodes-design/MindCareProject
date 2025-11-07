import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, isToday } from 'date-fns';
import { Calendar } from '../components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ScrollArea } from '../components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { useAuth } from '../hooks/useAuth';
import { Loader2, Clock, ArrowLeft, X, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { api } from '../integrations/api';

const timeSlots = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

const AppointmentScheduler = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [date, setDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [bookingNote, setBookingNote] = useState('');
  const [isBooking, setIsBooking] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  // Fetch appointments from backend
  const fetchAppointments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await api.get('/appointments', { params: { userId: user.id } });
      setAppointments(data.sort((a, b) => new Date(a.date_time) - new Date(b.date_time)));
    } catch (err) {
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { if (user) fetchAppointments(); }, [user, fetchAppointments]);

  const handleSelectSlot = (time) => {
    setSelectedSlot(time);
    setShowBookingDialog(true);
  };

  const handleBookAppointment = async () => {
    if (!selectedSlot || !user) return;

    const appointmentDateTime = new Date(date);
    const [hours, minutes] = selectedSlot.split(':');
    appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    // Optimistic update
    const tempId = `temp-${Date.now()}`;
    const newApt = { id: tempId, date_time: appointmentDateTime.toISOString(), note: bookingNote };
    setAppointments(prev => [...prev, newApt]);
    setShowBookingDialog(false);
    setSelectedSlot(null);
    setBookingNote('');
    setIsBooking(true);

    try {
      const { data } = await api.post('/appointments', {
        user_id: user.id,
        date_time: appointmentDateTime.toISOString(),
        note: bookingNote,
        status: 'scheduled'
      });
      setAppointments(prev => prev.map(apt => apt.id === tempId ? data : apt));
    } catch (err) {
      console.error('Error booking appointment:', err);
      setAppointments(prev => prev.filter(apt => apt.id !== tempId));
    } finally {
      setIsBooking(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    // Optimistic removal
    const backup = appointments;
    setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));

    try {
      await api.delete(`/appointments/${appointmentId}`);
    } catch (err) {
      console.error('Error canceling appointment:', err);
      setAppointments(backup); // revert on error
    }
  };

  const isSlotBooked = (time) => {
    const dateString = format(date, 'yyyy-MM-dd');
    const now = new Date();
    return appointments.some(apt => {
      const aptDate = new Date(apt.date_time);
      return format(aptDate, 'yyyy-MM-dd') === dateString &&
             format(aptDate, 'HH:mm') === time;
    }) || (isToday(date) && time <= format(now, 'HH:mm'));
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-accent/20 to-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      <nav className="border-b border-border/50 backdrop-blur-sm bg-card/50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Appointment Scheduler
            </h1>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Calendar */}
          <Card>
            <CardHeader>
              <CardTitle>Select Date</CardTitle>
              <CardDescription>Choose a date for your appointment</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(d) => d < new Date() || d > new Date(new Date().setMonth(new Date().getMonth() + 2))}
                className="rounded-md"
              />
            </CardContent>
          </Card>

          {/* Time Slots */}
          <Card>
            <CardHeader>
              <CardTitle>Available Time Slots</CardTitle>
              <CardDescription>Select a time for {format(date, 'MMMM d, yyyy')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map((time) => {
                  const booked = isSlotBooked(time);
                  return (
                    <Button
                      key={time}
                      variant={booked ? "outline" : "default"}
                      className={cn("w-full", booked && "opacity-50 cursor-not-allowed")}
                      disabled={booked}
                      onClick={() => handleSelectSlot(time)}
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      {time}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Appointment List */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Your Appointments</CardTitle>
              <CardDescription>Manage your scheduled appointments</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px] pr-4">
                <div className="space-y-4">
                  {appointments.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No appointments scheduled</p>
                  ) : (
                    appointments
                      .sort((a, b) => new Date(a.date_time) - new Date(b.date_time))
                      .map((apt) => (
                        <Card key={apt.id}>
                          <CardContent className="p-4 flex justify-between items-start">
                            <div>
                              <p className="font-medium">{format(new Date(apt.date_time), 'MMMM d, yyyy')}</p>
                              <p className="text-sm text-muted-foreground">{format(new Date(apt.date_time), 'HH:mm')}</p>
                              {apt.note && <p className="text-sm mt-2">{apt.note}</p>}
                            </div>
                            <Button variant="ghost" size="icon" className="text-destructive"
                              onClick={() => handleCancelAppointment(apt.id)}>
                              <X className="w-4 h-4" />
                            </Button>
                          </CardContent>
                        </Card>
                      ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Booking Dialog */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book Appointment</DialogTitle>
            <DialogDescription>
              Schedule an appointment for {format(date, 'MMMM d, yyyy')} at {selectedSlot}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Note (optional)</label>
              <textarea
                className="w-full min-h-[100px] rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Add any notes or comments about the appointment"
                value={bookingNote}
                onChange={(e) => setBookingNote(e.target.value)}
              />
            </div>
            <Button className="w-full" onClick={handleBookAppointment} disabled={isBooking}>
              {isBooking ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Booking'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AppointmentScheduler;
