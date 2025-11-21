// src/pages/AppointmentScheduler.jsx
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, isToday } from 'date-fns';
import { Calendar } from '../components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ScrollArea } from '../components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { useAuth } from '../hooks/useAuth';
import { Loader2, Clock, ArrowLeft, X, Calendar as CalendarIcon, Star, Shield, Clock4 } from 'lucide-react';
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
    const backup = appointments;
    setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));

    try {
      await api.delete(`/appointments/${appointmentId}`);
    } catch (err) {
      console.error('Error canceling appointment:', err);
      setAppointments(backup);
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your appointments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <nav className="border-b border-purple-200/50 backdrop-blur-lg bg-white/70 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="hover:bg-purple-100 transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="relative">
              <CalendarIcon className="w-8 h-8 text-purple-600" />
              <Star className="w-4 h-4 text-yellow-500 absolute -top-1 -right-1" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Mindcare Appointments
              </h1>
              <p className="text-xs text-gray-500">Schedule your therapy sessions</p>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-purple-500 to-pink-500 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{appointments.filter(apt => new Date(apt.date_time) >= new Date()).length}</p>
                  <p className="text-purple-100 text-sm">Upcoming Sessions</p>
                </div>
                <Clock4 className="w-8 h-8 text-white/80" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-blue-500 to-purple-500 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">{appointments.filter(apt => new Date(apt.date_time) < new Date()).length}</p>
                  <p className="text-blue-100 text-sm">Completed Sessions</p>
                </div>
                <Shield className="w-8 h-8 text-white/80" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-green-500 to-blue-500 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold">50min</p>
                  <p className="text-green-100 text-sm">Session Duration</p>
                </div>
                <Clock className="w-8 h-8 text-white/80" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calendar */}
          <Card className="lg:col-span-2 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-t-lg pb-4">
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5" />
                Select Date
              </CardTitle>
              <CardDescription className="text-purple-100">
                Choose a date for your therapy session
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 flex justify-center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(d) => d < new Date() || d > new Date(new Date().setMonth(new Date().getMonth() + 2))}
                className="rounded-lg border-0"
              />
            </CardContent>
          </Card>

          {/* Time Slots */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg pb-4">
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Available Slots
              </CardTitle>
              <CardDescription className="text-blue-100">
                Select a time for {format(date, 'MMMM d, yyyy')}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                {timeSlots.map((time) => {
                  const booked = isSlotBooked(time);
                  return (
                    <Button
                      key={time}
                      variant={booked ? "outline" : "default"}
                      className={cn(
                        "w-full justify-start py-3 px-4 rounded-xl transition-all duration-200",
                        booked 
                          ? "border-gray-300 text-gray-400 bg-gray-50 cursor-not-allowed" 
                          : "bg-white text-gray-700 border-2 border-purple-200 hover:border-purple-400 hover:bg-purple-50 hover:shadow-md"
                      )}
                      disabled={booked}
                      onClick={() => handleSelectSlot(time)}
                    >
                      <Clock className={cn("w-4 h-4 mr-3", booked ? "text-gray-400" : "text-purple-500")} />
                      <span className={cn("font-medium", booked && "line-through")}>{time}</span>
                      {booked && <span className="ml-auto text-xs text-gray-400">Booked</span>}
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Appointment List */}
          <Card className="lg:col-span-3 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-t-lg pb-4">
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Your Appointments
              </CardTitle>
              <CardDescription className="text-green-100">
                Manage your scheduled therapy sessions
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-4">
                  {appointments.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <CalendarIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-semibold">No appointments scheduled</p>
                      <p className="text-sm">Book your first session to get started</p>
                    </div>
                  ) : (
                    appointments
                      .sort((a, b) => new Date(a.date_time) - new Date(b.date_time))
                      .map((apt) => {
                        const isPast = new Date(apt.date_time) < new Date();
                        return (
                          <Card key={apt.id} className={cn(
                            "border-l-4 transition-all hover:shadow-md",
                            isPast 
                              ? "border-l-gray-400 bg-gray-50" 
                              : "border-l-purple-500 bg-white"
                          )}>
                            <CardContent className="p-6 flex justify-between items-center">
                              <div className="flex items-center gap-4">
                                <div className={cn(
                                  "w-12 h-12 rounded-xl flex items-center justify-center",
                                  isPast ? "bg-gray-100" : "bg-purple-100"
                                )}>
                                  <CalendarIcon className={cn(
                                    "w-6 h-6",
                                    isPast ? "text-gray-500" : "text-purple-600"
                                  )} />
                                </div>
                                <div>
                                  <p className={cn(
                                    "font-semibold",
                                    isPast ? "text-gray-600" : "text-gray-900"
                                  )}>
                                    {format(new Date(apt.date_time), 'MMMM d, yyyy')}
                                  </p>
                                  <p className={cn(
                                    "text-sm",
                                    isPast ? "text-gray-500" : "text-purple-600 font-medium"
                                  )}>
                                    {format(new Date(apt.date_time), 'h:mm a')}
                                  </p>
                                  {apt.note && (
                                    <p className="text-sm text-gray-600 mt-1 bg-gray-50 rounded-lg px-3 py-2 border">
                                      {apt.note}
                                    </p>
                                  )}
                                </div>
                              </div>
                              {!isPast && (
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl"
                                  onClick={() => handleCancelAppointment(apt.id)}
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Booking Dialog */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="max-w-md rounded-2xl border-0 shadow-2xl bg-white">
          <DialogHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-t-2xl p-6">
            <DialogTitle className="flex items-center gap-2 text-white">
              <CalendarIcon className="w-5 h-5" />
              Book Therapy Session
            </DialogTitle>
            <DialogDescription className="text-purple-100">
              Schedule your appointment for {format(date, 'MMMM d, yyyy')} at {selectedSlot}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 p-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                Session Notes (optional)
              </label>
              <textarea
                className="w-full min-h-[120px] rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                placeholder="What would you like to focus on in this session? Any specific concerns or goals?"
                value={bookingNote}
                onChange={(e) => setBookingNote(e.target.value)}
              />
            </div>
            <Button 
              className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg py-3 text-lg font-semibold transition-all duration-200"
              onClick={handleBookAppointment} 
              disabled={isBooking}
            >
              {isBooking ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Booking Session...
                </>
              ) : (
                'Confirm Booking'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AppointmentScheduler;