import { Button } from "../components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { MessageCircle, Users, BookOpen, Sparkles } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      <nav className="border-b border-border/50 backdrop-blur-sm bg-card/50">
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
          </div>

          <div className="grid md:grid-cols-3 gap-6 pt-12">
            <div className="p-6 rounded-2xl bg-card border border-border hover:shadow-medium transition-all">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Community Posts</h3>
              <p className="text-sm text-muted-foreground">
               Your words matter. Share, support, and grow together in a space that protects your privacy.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-card border border-border hover:shadow-medium transition-all">
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-4 mx-auto">
                <MessageCircle className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Real-Time Chat</h3>
              <p className="text-sm text-muted-foreground">
               Connect instantly and share real moments through live chats that bring people together.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-card border border-border hover:shadow-medium transition-all">
              <div className="w-12 h-12 rounded-full bg-accent/50 flex items-center justify-center mb-4 mx-auto">
                <BookOpen className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Resource Library</h3>
              <p className="text-sm text-muted-foreground">
                Access thoughtful articles and real experiences shared by our community.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
