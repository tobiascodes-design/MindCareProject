import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { Calendar } from '../components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import { Smile, Meh, Frown, PlusCircle, Heart, Calendar as CalendarIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { api } from '../integrations/api';
import { toast } from 'sonner';
import EmojiPicker from '../components/EmojiPicker';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const moodOptions = [
  { value: 'happy', icon: Smile, label: 'Happy', color: 'text-green-500', bgColor: 'bg-green-100' },
  { value: 'neutral', icon: Meh, label: 'Neutral', color: 'text-yellow-500', bgColor: 'bg-yellow-100' },
  { value: 'sad', icon: Frown, label: 'Sad', color: 'text-blue-500', bgColor: 'bg-blue-100' },
];

const MoodTracker = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [date, setDate] = useState(new Date());
  const [moods, setMoods] = useState({});
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState('');
  const noteTextareaRef = useRef(null);

  const insertEmoji = (emoji) => {
    const el = noteTextareaRef.current;
    if (el) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const newVal = note.slice(0, start) + emoji + note.slice(end);
      setNote(newVal);
      setTimeout(() => { el.selectionStart = el.selectionEnd = start + emoji.length; el.focus(); }, 0);
    } else {
      setNote((c) => c + emoji);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // Fetch moods from backend on mount, seeded from localStorage
  useEffect(() => {
    if (!user) return;

    const fetchMoods = async () => {
      // Start with whatever is in localStorage so the calendar isn't blank
      const local = localStorage.getItem('mindcare_moods');
      if (local) {
        try { setMoods(JSON.parse(local)); } catch { /* ignore */ }
      }

      try {
        const res = await api.get('/moods');
        const moodsObj = {};
        (res.data.data || []).forEach((m) => {
          moodsObj[m.date] = { mood: m.mood, note: m.note };
        });
        setMoods(moodsObj);
        localStorage.setItem('mindcare_moods', JSON.stringify(moodsObj));
      } catch (error) {
        console.error('Failed to fetch moods:', error);
      }
    };

    fetchMoods();
  }, [user]);

  const handleMoodSubmit = async () => {
    if (!selectedMood) return;

    try {
      const dateString = format(date, 'yyyy-MM-dd');

      // Persist to backend
      try {
        await api.post('/moods', { mood: selectedMood, note, date: dateString });
      } catch {
        // fall through — localStorage is always saved below
      }

      // Always keep a local copy so the calendar renders immediately
      const newMoods = {
        ...moods,
        [dateString]: { mood: selectedMood, note }
      };
      setMoods(newMoods);
      localStorage.setItem('mindcare_moods', JSON.stringify(newMoods));

      toast.success('Mood recorded! 💫');
      setSelectedMood(null);
      setNote('');
    } catch (error) {
      console.error('Failed to save mood:', error);
      toast.error('Failed to save mood');
    }
  };

  const getDayMood = (day) => {
    const dateString = format(day, 'yyyy-MM-dd');
    return moods[dateString]?.mood;
  };

  const getMoodStats = () => {
    const totalEntries = Object.keys(moods).length;
    const happyDays = Object.values(moods).filter(m => m.mood === 'happy').length;
    return { totalEntries, happyDays };
  };

  const { totalEntries, happyDays } = getMoodStats();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="w-8 h-8 animate-spin border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar activePage="mood tracker" />
      <div className="container mx-auto max-w-6xl pt-24 px-4 pb-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Mood Tracker
            </h1>
          </div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Track your emotional journey and gain insights into your mental well-being patterns
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-blue-200">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">{totalEntries}</div>
              <div className="text-gray-600">Days Tracked</div>
            </CardContent>
          </Card>
          <Card className="bg-white/80 backdrop-blur-sm border-green-200">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">{happyDays}</div>
              <div className="text-gray-600">Happy Days</div>
            </CardContent>
          </Card>
          <Card className="bg-white/80 backdrop-blur-sm border-purple-200">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {totalEntries > 0 ? Math.round((happyDays / totalEntries) * 100) : 0}%
              </div>
              <div className="text-gray-600">Positive Rate</div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Calendar */}
          <Card className="flex-1 bg-white/80 backdrop-blur-sm border-blue-200">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-blue-600">
                <CalendarIcon className="w-5 h-5" />
                Calendar
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border-0"
                components={{
                  DayButton: ({ day, ...props }) => {
                    const mood = getDayMood(day.date);
                    const moodOption = moodOptions.find(m => m.value === mood);
                    const dotColor = mood === 'happy' ? '#10B981'
                      : mood === 'neutral' ? '#F59E0B'
                      : mood === 'sad' ? '#3B82F6'
                      : null;
                    return (
                      <button {...props}>
                        {props.children}
                        {dotColor && (
                          <span
                            className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: dotColor }}
                          />
                        )}
                      </button>
                    );
                  }
                }}
              />
            </CardContent>
          </Card>

          {/* Mood Details */}
          <Card className="flex-1 bg-white/80 backdrop-blur-sm border-purple-200">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-purple-600">
                  {format(date, 'EEEE, MMMM d, yyyy')}
                </CardTitle>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      <PlusCircle className="w-4 h-4 mr-2" />
                      Add Mood
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80 p-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold text-lg text-gray-800">How are you feeling?</h4>
                      <div className="flex justify-between gap-2">
                        {moodOptions.map(({ value, icon: Icon, label, color, bgColor }) => (
                          <button
                            key={value}
                            onClick={() => setSelectedMood(value)}
                            className={cn(
                              "flex-1 flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all",
                              selectedMood === value 
                                ? "border-blue-500 bg-blue-50" 
                                : "border-gray-200 hover:border-gray-300"
                            )}
                          >
                            <div className={cn("w-12 h-12 rounded-full flex items-center justify-center", bgColor)}>
                              <Icon className={cn("w-6 h-6", color)} />
                            </div>
                            <span className="text-sm font-medium text-gray-700">{label}</span>
                          </button>
                        ))}
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">
                          Notes (optional)
                        </label>
                        <textarea
                          ref={noteTextareaRef}
                          className="w-full min-h-[100px] rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="What's on your mind today?"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                        />
                        <div className="flex items-center gap-2">
                          <EmojiPicker onSelect={insertEmoji} />
                        </div>
                      </div>
                      <Button 
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                        onClick={handleMoodSubmit}
                        disabled={!selectedMood}
                      >
                        Save Mood Entry
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </CardHeader>
            <CardContent>
              {moods[format(date, 'yyyy-MM-dd')] ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                    <span className="text-lg font-semibold text-gray-700">Mood:</span>
                    {(() => {
                      const mood = moods[format(date, 'yyyy-MM-dd')].mood;
                      const moodOption = moodOptions.find(m => m.value === mood);
                      const Icon = moodOption?.icon;
                      return Icon && (
                        <div className="flex items-center gap-2">
                          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", moodOption.bgColor)}>
                            <Icon className={cn("w-5 h-5", moodOption.color)} />
                          </div>
                          <span className="font-medium text-gray-800">{moodOption.label}</span>
                        </div>
                      );
                    })()}
                  </div>
                  {moods[format(date, 'yyyy-MM-dd')].note && (
                    <div className="space-y-3">
                      <span className="text-lg font-semibold text-gray-700">Reflection:</span>
                      <p className="text-gray-600 bg-gray-50 p-4 rounded-xl leading-relaxed">
                        {moods[format(date, 'yyyy-MM-dd')].note}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 text-lg mb-2">No mood recorded today</p>
                  <p className="text-gray-400">Click "Add Mood" to track how you're feeling</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default MoodTracker;