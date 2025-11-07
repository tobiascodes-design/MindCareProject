import { Button } from "../components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { MessageCircle, Users, BookOpen, Sparkles } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      {/* Navigation */}
      <nav className="border-b border-border/50 backdrop-blur-sm bg-card/50 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Community Hub
          </h1>

          {user ? (
            <div className="flex gap-3">
              <Button onClick={() => navigate("/community")} variant="ghost">
                Community
              </Button>
              <Button onClick={() => navigate("/chat")} variant="ghost">
                Chat
              </Button>
              <Button onClick={() => navigate("/articles")} variant="ghost">
                Articles
              </Button>
              <Button onClick={signOut} variant="outline">
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button onClick={() => navigate("/login")} variant="ghost">
                Login
              </Button>
              <Button onClick={() => navigate("/register")} variant="gradient">
                Get Started
              </Button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/50 border border-border">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium">
              Private hearts. Strong minds. One community.
            </span>
          </div>

          <h1 className="text-6xl font-bold leading-tight">
            Let it Out,
            <br />
            <span className="bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
              You're in a safe place.
            </span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join a supportive community where you can share, connect, and grow freely.
            Your identity stays private — your voice creates impact.
          </p>

          <div className="flex gap-4 justify-center pt-4">
            {!user && (
              <>
                <Button
                  size="lg"
                  variant="gradient"
                  onClick={() => navigate("/register")}
                  className="text-lg h-14 px-8"
                >
                  Join Community
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate("/login")}
                  className="text-lg h-14 px-8"
                >
                  Sign In
                </Button>
              </>
            )}
            {user && (
              <Button
                size="lg"
                variant="gradient"
                onClick={() => navigate("/community")}
                className="text-lg h-14 px-8"
              >
                Go to Community
              </Button>
            )}
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 pt-12">
            <FeatureCard
              icon={<Users className="w-6 h-6 text-primary" />}
              title="Community Posts"
              description="Your words matter. Share, support, and grow together in a space that protects your privacy."
              bgClass="bg-primary/10"
            />
            <FeatureCard
              icon={<MessageCircle className="w-6 h-6 text-secondary" />}
              title="Real-Time Chat"
              description="Connect instantly and share real moments through live chats that bring people together."
              bgClass="bg-secondary/10"
            />
            <FeatureCard
              icon={<BookOpen className="w-6 h-6 text-accent-foreground" />}
              title="Resource Library"
              description="Access thoughtful articles and real experiences shared by our community."
              bgClass="bg-accent/50"
            />
          </div>
        </div>
      </main>
    </div>
  );
};

// FeatureCard component
const FeatureCard = ({ icon, title, description, bgClass }) => (
  <div className="p-6 rounded-2xl bg-card border border-border hover:shadow-medium transition-all">
    <div className={`w-12 h-12 rounded-full ${bgClass} flex items-center justify-center mb-4 mx-auto`}>
      {icon}
    </div>
    <h3 className="font-semibold text-lg mb-2">{title}</h3>
    <p className="text-sm text-muted-foreground">{description}</p>
  </div>
);

export default Home;
