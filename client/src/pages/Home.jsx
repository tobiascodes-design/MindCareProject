import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useEffect, useState } from 'react';
import Footer from '../components/Footer';
import {
  Heart, Brain, BookOpen, Users, MessageCircle, Shield,
  Clock, Lock, ArrowRight, ChevronRight, Phone
} from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [memberCount, setMemberCount] = useState(0);

  useEffect(() => {
    fetch('/api/auth/count')
      .then(r => r.json())
      .then(d => { if (d.success) setMemberCount(d.count); })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen">
      {/* ============ NAVBAR ============ */}
      <nav className="mt-navbar fixed top-0 left-0 right-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-r from-blue-500 to-teal-400 rounded-lg flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">MindCare</span>
          </a>

          <div className="hidden md:flex items-center gap-8">
            <a href="/" className="nav-link active">Home</a>
            <a href="/community" className="nav-link">Community</a>
            <a href="/articles" className="nav-link">Resources</a>
            <a href="/mood-tracker" className="nav-link">Mood Tracker</a>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <a href="/community" className="mt-btn-primary text-sm !py-2.5 !px-5">
                  Enter Community
                </a>
                <button onClick={signOut} className="text-white/60 hover:text-white text-sm font-medium transition-colors">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('/login')} className="text-white/80 hover:text-white text-sm font-medium transition-colors">
                  Sign In
                </button>
                <a onClick={() => navigate('/register')} className="mt-btn-primary text-sm !py-2.5 !px-5 cursor-pointer">
                  Get Started
                </a>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ============ HERO ============ */}
      <section className="mt-hero min-h-screen flex items-center pt-20">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <span className="mt-badge-accent mb-6 inline-block">Your Safe Space for Mental Wellness</span>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6 mt-6">
              Find Your Peace in a{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-300">
                Supportive Community
              </span>
            </h1>

            <p className="text-lg text-white/70 mb-8 max-w-xl leading-relaxed">
              Join a compassionate community where you can share your journey, find support,
              and grow together. Your privacy is protected, your voice is valued.
            </p>

            <div className="flex flex-wrap gap-4 mb-12">
              {!user ? (
                <>
                  <a onClick={() => navigate('/register')} className="mt-btn-primary cursor-pointer">
                    Join Community <ArrowRight className="w-5 h-5" />
                  </a>
                  <a onClick={() => navigate('/login')} className="mt-btn-outline cursor-pointer">
                    Sign In
                  </a>
                </>
              ) : (
                <a onClick={() => navigate('/community')} className="mt-btn-primary cursor-pointer">
                  Enter Community <ArrowRight className="w-5 h-5" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap gap-4">
              <div className="mt-info-badge">
                <Clock className="w-5 h-5" />
                <div>
                  <span>Available</span>
                  <strong>24/7 Support</strong>
                </div>
              </div>
              <div className="mt-info-badge">
                <Lock className="w-5 h-5" />
                <div>
                  <span>Your Privacy</span>
                  <strong>100% Protected</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Hero feature cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-16">
            {[
              { icon: Users, title: 'Community Support', desc: 'Connect with others who understand your journey' },
              { icon: Brain, title: 'Mood Tracking', desc: 'Monitor your emotional well-being over time' },
              { icon: BookOpen, title: 'Wellness Resources', desc: 'Access expert articles on mental health topics' },
            ].map((f, i) => (
              <div key={i} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all duration-300 cursor-pointer" onClick={() => navigate(user ? '/community' : '/register')}>
                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ ABOUT ============ */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Image + badge */}
            <div className="relative">
              <div className="rounded-2xl overflow-hidden min-h-[380px]">
                <img
                  src="https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=600&h=400&fit=crop&q=80"
                  alt="Person practicing mindfulness and mental wellness"
                  className="w-full h-full object-cover rounded-2xl"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-[#1a2332] text-white rounded-xl px-6 py-4 shadow-xl">
                <span className="text-3xl font-bold text-blue-400">{memberCount}+</span>
                <span className="block text-sm text-white/70">Community Members</span>
              </div>
            </div>

            {/* Right: Content */}
            <div>
              <span className="text-blue-600 font-semibold text-sm uppercase tracking-wider">About MindCare</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#1a2332] mt-3 mb-5">
                Committed to Your Mental Wellness
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                MindCare is a safe, anonymous community designed to support your mental health journey.
                Whether you're going through a difficult time or simply want to maintain your emotional
                well-being, we're here for you.
              </p>
              <p className="text-gray-600 leading-relaxed mb-8">
                Our platform combines peer support, professional resources, and evidence-based tools
                to help you thrive. Everything is private, secure, and judgment-free.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { icon: Shield, title: 'Privacy First', desc: 'Your identity is always protected' },
                  { icon: Users, title: 'Peer Support', desc: 'Connect with others who understand' },
                  { icon: BookOpen, title: 'Expert Resources', desc: 'Curated articles by professionals' },
                  { icon: Brain, title: 'Self-Awareness', desc: 'Track and understand your moods' },
                ].map((f, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <f.icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-[#1a2332] text-sm">{f.title}</h4>
                      <p className="text-gray-500 text-sm mt-0.5">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-4 mt-8">
                <a onClick={() => navigate('/community')} className="mt-btn-primary-solid cursor-pointer">
                  Explore Community <ChevronRight className="w-4 h-4" />
                </a>
                <a onClick={() => navigate('/articles')} className="mt-btn-outline-dark cursor-pointer">
                  Read Resources
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ SERVICES ============ */}
      <section className="py-20 bg-[#f8fafc]">
        <div className="container mx-auto px-4">
          <div className="mt-section-title">
            <h2>What We Offer</h2>
            <p>Tools and resources designed to support your mental health journey</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: Users,
                title: 'Support Groups',
                desc: 'Join topic-based groups like Anxiety Support, Depression Recovery, and more. Share experiences in a safe, moderated environment.',
                features: ['Anonymous participation', 'Moderated conversations', '10 permanent groups'],
                color: 'from-blue-500 to-blue-600',
              },
              {
                icon: MessageCircle,
                title: 'Anonymous Posts',
                desc: 'Share your thoughts and feelings anonymously. Receive supportive reactions and private encouragement from the community.',
                features: ['Post anonymously', 'Support reactions', 'Private encouragement'],
                color: 'from-purple-500 to-purple-600',
              },
              {
                icon: Brain,
                title: 'Mood Tracking',
                desc: 'Track your daily emotions with our visual calendar. Identify patterns, monitor your progress, and build self-awareness over time.',
                features: ['Visual calendar', 'Daily mood logs', 'Progress statistics'],
                color: 'from-teal-500 to-teal-600',
              },
              {
                icon: BookOpen,
                title: 'Wellness Resources',
                desc: 'Access a library of expert-written articles on anxiety, depression, self-care, mindfulness, and more. Knowledge is power.',
                features: ['Expert-written articles', 'Multiple categories', 'Search & filter'],
                color: 'from-orange-500 to-red-500',
              },
            ].map((s, i) => (
              <div key={i} className="mt-service-card flex gap-5">
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${s.color} flex items-center justify-center flex-shrink-0`}>
                  <s.icon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1a2332] mb-2">{s.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-3">{s.desc}</p>
                  <ul className="space-y-1.5">
                    {s.features.map((f, fi) => (
                      <li key={fi} className="flex items-center gap-2 text-sm text-gray-600">
                        <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <a onClick={() => navigate(user ? '/community' : '/register')} className="inline-flex items-center gap-1.5 text-blue-600 font-medium text-sm mt-3 hover:text-blue-700 cursor-pointer transition-colors">
                    Learn More <ChevronRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA ============ */}
      <section className="mt-cta py-20">
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-5">
              Start Your Journey Today
            </h2>
            <p className="text-white/70 text-lg leading-relaxed mb-8">
              Join thousands of people who have found support, connection, and hope
              in our community. Your path to better mental health begins with a single step.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a onClick={() => navigate('/register')} className="mt-btn-primary cursor-pointer">
                Join Free Now <ArrowRight className="w-5 h-5" />
              </a>
              <a onClick={() => navigate('/articles')} className="mt-btn-outline cursor-pointer">
                Explore Resources
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
            {[
              { icon: Clock, title: '24/7 Available', desc: 'Access support anytime, day or night. Our community never sleeps.' },
              { icon: Lock, title: 'Completely Private', desc: 'Your identity stays hidden. Share freely without fear of judgment.' },
              { icon: Users, title: 'Strong Community', desc: 'Connect with thousands who understand what you\'re going through.' },
            ].map((f, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-6 text-center">
                <div className="w-14 h-14 bg-blue-500/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <f.icon className="w-7 h-7 text-blue-400" />
                </div>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Emergency */}
          <div className="mt-12 bg-red-500/10 border border-red-500/20 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
                <Phone className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h4 className="text-white font-semibold">Need Immediate Help?</h4>
                <p className="text-white/60 text-sm">If you're in crisis, please reach out to a helpline</p>
              </div>
            </div>
            <a href="tel:911" className="mt-emergency mt-btn-primary-solid !bg-red-600 hover:!bg-red-700 cursor-pointer">
              <Phone className="w-4 h-4" /> Call 911
            </a>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <Footer />
    </div>
  );
};

export default Home;
