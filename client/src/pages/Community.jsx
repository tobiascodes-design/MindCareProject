import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../integrations/supabase/client';
import NewPost from '../components/NewPost';
import PostCard from '../components/PostCard';
import { Loader2, MessageCircle, BookOpen, LogOut } from 'lucide-react';

const Community = () => {
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profiles(anonymous_name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const subscribeToChanges = () => {
      const channel = supabase
        .channel('posts-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'posts'
          },
          () => {
            fetchPosts();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    };

    if (user) {
      fetchPosts();
      const unsubscribe = subscribeToChanges();
      // Cleanup subscription on unmount
      return () => {
        unsubscribe();
      };
    }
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
      <nav className="border-b border-border/50 backdrop-blur-sm bg-card/50 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Community
          </h1>
          <div className="flex gap-2">
            <Button onClick={() => navigate('/chat')} variant="ghost" size="sm">
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat
            </Button>
            <Button onClick={() => navigate('/articles')} variant="ghost" size="sm">
              <BookOpen className="w-4 h-4 mr-2" />
              Articles
            </Button>
            <Button onClick={signOut} variant="outline" size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="space-y-6">
          <NewPost onPostCreated={fetchPosts} />
          
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {posts.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No posts yet. Be the first to share!
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Community;
