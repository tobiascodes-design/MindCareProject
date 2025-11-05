import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { Calendar } from '../components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../integrations/supabase/client';
import { 
  Smile, 
  Meh,
  Frown,
  Loader2,
  PlusCircle
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';

const moodOptions = [
  { value: 'happy', icon: Smile, label: 'Happy', color: 'text-green-500' },
  { value: 'neutral', icon: Meh, label: 'Neutral', color: 'text-yellow-500' },
  { value: 'sad', icon: Frown, label: 'Sad', color: 'text-blue-500' },
];

const MoodTracker = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [date, setDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [moods, setMoods] = useState({});
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const fetchMoods = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('moods')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;

      const moodMap = {};
      data.forEach(mood => {
        moodMap[mood.date] = {
          mood: mood.mood,
          note: mood.note,
          id: mood.id
        };
      });

      setMoods(moodMap);
    } catch (error) {
      console.error('Error fetching moods:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user) {
      fetchMoods();
    }
  }, [user, fetchMoods]);


  const handleMoodSubmit = async () => {
    if (!selectedMood) return;

    const dateString = format(date, 'yyyy-MM-dd');
    const existingMood = moods[dateString];

    try {
      if (existingMood) {
        const { error } = await supabase
          .from('moods')
          .update({
            mood: selectedMood,
            note,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingMood.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('moods')
          .insert({
            user_id: user.id,
            date: dateString,
            mood: selectedMood,
            note
          });

        if (error) throw error;
      }

      setMoods(prev => ({
        ...prev,
        [dateString]: {
          mood: selectedMood,
          note,
          id: existingMood?.id
        }
      }));

      setSelectedMood(null);
      setNote('');
    } catch (error) {
      console.error('Error saving mood:', error);
    }
  };

  const getDayMood = (day) => {
    const dateString = format(day, 'yyyy-MM-dd');
    return moods[dateString]?.mood;
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-accent/20 to-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Mood Tracker
              </CardTitle>
              <CardDescription>
                Track your daily moods and emotions to better understand your mental well-being
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-6">
                <Card className="flex-1">
                  <CardHeader>
                    <CardTitle className="text-lg">Calendar</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      modifiers={{
                        booked: (day) => getDayMood(day) !== undefined,
                      }}
                      modifiersStyles={{
                        booked: {
                          fontWeight: 'bold',
                        }
                      }}
                    />
                  </CardContent>
                </Card>

                <Card className="flex-1">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {format(date, 'MMMM d, yyyy')}
                      </CardTitle>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="icon">
                            <PlusCircle className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80">
                          <div className="space-y-4">
                            <h4 className="font-medium leading-none">Add Mood</h4>
                            <div className="flex justify-between">
                              {moodOptions.map(({ value, icon: Icon, label, color }) => (
                                <Button
                                  key={value}
                                  variant={selectedMood === value ? "default" : "outline"}
                                  className="flex-1 mx-1"
                                  onClick={() => setSelectedMood(value)}
                                >
                                  <Icon className={cn("w-4 h-4 mr-2", color)} />
                                  {label}
                                </Button>
                              ))}
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-medium leading-none">
                                Note (optional)
                              </label>
                              <textarea
                                className="w-full min-h-[100px] rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                placeholder="How are you feeling today?"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                              />
                            </div>
                            <Button 
                              className="w-full" 
                              onClick={handleMoodSubmit}
                              disabled={!selectedMood}
                            >
                              Save Mood
                            </Button>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {moods[format(date, 'yyyy-MM-dd')] ? (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Mood:</span>
                          {(() => {
                            const mood = moods[format(date, 'yyyy-MM-dd')].mood;
                            const MoodIcon = moodOptions.find(m => m.value === mood)?.icon;
                            return MoodIcon && (
                              <MoodIcon className={cn(
                                "w-5 h-5",
                                moodOptions.find(m => m.value === mood)?.color
                              )} />
                            );
                          })()}
                        </div>
                        {moods[format(date, 'yyyy-MM-dd')].note && (
                          <div className="space-y-2">
                            <span className="text-sm font-medium">Note:</span>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                              {moods[format(date, 'yyyy-MM-dd')].note}
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-muted-foreground">
                        <p>No mood recorded for this day</p>
                        <p className="text-sm">Click the + button to add one</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MoodTracker;