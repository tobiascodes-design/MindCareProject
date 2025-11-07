import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import NewPost from '../components/NewPost';
import PostCard from '../components/PostCard';
import { Loader2, MessageCircle, BookOpen, LogOut } from 'lucide-react';
import { api } from '../integrations/api'; // Axios instance with token

const Community = () => {
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  // Fetch posts from backend
  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/posts'); // Axios auto-handles token
      setPosts(response.data.data || []);
    } catch (err) {
      console.error('Error fetching posts:', err);
      setError('Failed to fetch posts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Poll posts every 5 seconds
  useEffect(() => {
    if (!user) return;
    fetchPosts();
    const interval = setInterval(fetchPosts, 5000);
    return () => clearInterval(interval);
  }, [user, fetchPosts]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-accent/20 to-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      {/* Navigation */}
      <nav className="border-b border-border/50 backdrop-blur-sm bg-card/50 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Community
          </h1>
          <div className="flex gap-2">
            <Button onClick={() => navigate('/chat')} variant="ghost" size="sm">
              <MessageCircle className="w-4 h-4 mr-2" /> Chat
            </Button>
            <Button onClick={() => navigate('/articles')} variant="ghost" size="sm">
              <BookOpen className="w-4 h-4 mr-2" /> Articles
            </Button>
            <Button onClick={signOut} variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-2" /> Sign Out
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-2xl space-y-6">
        {/* New Post */}
        <NewPost onPostCreated={fetchPosts} />

        {/* Posts */}
        <div className="space-y-4">
          {error && (
            <div className="text-center text-red-500 py-2">{error}</div>
          )}

          {posts.length === 0 && !error && (
            <div className="text-center py-12 text-muted-foreground">
              No posts yet. Be the first to share!
            </div>
          )}

          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      </main>
    </div>
  );
};

export default Community;
