// src/pages/Home.jsx
import { Button } from "../components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Users, BookOpen, Sparkles, Heart, Brain } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Navigation */}
      <nav className="border-b border-blue-200/50 backdrop-blur-sm bg-white/80 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Mindcare
            </h1>
          </div>

          {user ? (
            <div className="flex gap-2">
              <Button onClick={() => navigate("/community")} variant="ghost" className="text-blue-600 hover:text-blue-700">
                Community
              </Button>
              <Button onClick={() => navigate("/articles")} variant="ghost" className="text-blue-600 hover:text-blue-700">
                Resources
              </Button>
              <Button onClick={() => navigate("/mood")} variant="ghost" className="text-blue-600 hover:text-blue-700">
                Mood Tracker
              </Button>
              <Button onClick={signOut} variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50">
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button onClick={() => navigate("/login")} variant="ghost" className="text-blue-600 hover:text-blue-700">
                Login
              </Button>
              <Button 
                onClick={() => navigate("/register")} 
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                Get Started
              </Button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-6xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 border border-blue-200">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">
              Your safe space for mental wellness
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold leading-tight">
            Find Your Peace in
            <br />
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
              Supportive Community
            </span>
          </h1>

          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Join a compassionate community where you can share your journey, find support, 
            and grow together. Your privacy is protected, your voice is valued.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
            {!user && (
              <>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg h-14 px-8 shadow-lg"
                  onClick={() => navigate("/register")}
                >
                  Start Your Journey
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-blue-300 text-blue-600 hover:bg-blue-50 text-lg h-14 px-8"
                  onClick={() => navigate("/login")}
                >
                  Sign In
                </Button>
              </>
            )}
            {user && (
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg h-14 px-8"
                onClick={() => navigate("/community")}
                >
                Enter Community
              </Button>
            )}
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 pt-16">
            <FeatureCard
              icon={<Users className="w-8 h-8 text-blue-600" />}
              title="Safe Community"
              description="Share your thoughts and experiences in a moderated, supportive environment that prioritizes your privacy."
              bgClass="bg-blue-100"
            />
            <FeatureCard
              icon={<Brain className="w-8 h-8 text-purple-600" />}
              title="Mood Tracking"
              description="Monitor your emotional well-being with our intuitive mood tracker and gain insights into your mental health patterns."
              bgClass="bg-purple-100"
            />
            <FeatureCard
              icon={<BookOpen className="w-8 h-8 text-indigo-600" />}
              title="Resources"
              description="Access curated mental health resources, articles, and tools to support your wellness journey."
              bgClass="bg-indigo-100"
            />
          </div>
        </div>
      </main>
    </div>
  );
};

// FeatureCard component
const FeatureCard = ({ icon, title, description, bgClass }) => (
  <div className="group p-8 rounded-2xl bg-white border border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
    <div className={`w-16 h-16 rounded-2xl ${bgClass} flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300`}>
      {icon}
    </div>
    <h3 className="font-semibold text-xl mb-4 text-gray-800">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
  </div>
);

export default Home;