import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { Command, CommandInput } from '../components/ui/command';
import { 
  Loader2, 
  ArrowLeft, 
  BookOpen, 
  ChevronRight, 
  Bookmark,
  BookmarkCheck,
  Filter
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const Articles = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const [articlesResponse, bookmarksResponse] = await Promise.all([
        supabase
          .from('articles')
          .select(`
            *,
            profiles(anonymous_name)
          `)
          .order('created_at', { ascending: false }),
        supabase
          .from('bookmarks')
          .select('article_id')
          .eq('user_id', user?.id)
      ]);

      if (articlesResponse.error) throw articlesResponse.error;
      if (bookmarksResponse.error) throw bookmarksResponse.error;

      setArticles(articlesResponse.data || []);
      setBookmarks(bookmarksResponse.data?.map(b => b.article_id) || []);
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user) {
      fetchArticles();
    }
  }, [user, fetchArticles]);

  const getExcerpt = (content, maxLength = 200) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, content.lastIndexOf(' ', maxLength)) + '...';
  };

  const toggleBookmark = async (articleId) => {
    try {
      const isBookmarked = bookmarks.includes(articleId);
      
      if (isBookmarked) {
        const { error } = await supabase
          .from('bookmarks')
          .delete()
          .eq('user_id', user.id)
          .eq('article_id', articleId);
        
        if (error) throw error;
        setBookmarks(prev => prev.filter(id => id !== articleId));
      } else {
        const { error } = await supabase
          .from('bookmarks')
          .insert({ user_id: user.id, article_id: articleId });
        
        if (error) throw error;
        setBookmarks(prev => [...prev, articleId]);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  const filteredArticles = useMemo(() => {
    return articles.filter(article => {
      const matchesSearch = searchQuery.trim() === '' ||
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.content.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === 'all' || 
        article.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [articles, searchQuery, selectedCategory]);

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
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/community')}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Resource Library
            </h1>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-4 max-w-4xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Command className="rounded-lg border shadow-sm">
            <CommandInput
              placeholder="Search articles..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
          </Command>
          <div className="flex gap-2">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory('all')}
            >
              <Filter className="w-4 h-4 mr-2" />
              All
            </Button>
            {['mental-health', 'self-care', 'relationships', 'wellness'].map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category.split('-').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          {filteredArticles.length === 0 ? (
            <Card className="shadow-soft">
              <CardContent className="pt-12 pb-12 text-center">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {articles.length === 0
                    ? "No articles yet. Check back soon for helpful resources!"
                    : "No articles match your search criteria."}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredArticles.map((article) => (
              <Card key={article.id} className="shadow-soft hover:shadow-medium transition-all group">
                <CardHeader>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-2xl group-hover:text-primary transition-colors">
                        {article.title}
                      </CardTitle>
                      <CardDescription>
                        By {article.profiles.anonymous_name} •{' '}
                        {formatDistanceToNow(new Date(article.created_at), { addSuffix: true })}
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(article.id);
                      }}
                    >
                      {bookmarks.includes(article.id) ? (
                        <BookmarkCheck className="w-5 h-5 text-primary" />
                      ) : (
                        <Bookmark className="w-5 h-5" />
                      )}
                    </Button>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="secondary">
                      {article.category?.split('-').map(word => 
                        word.charAt(0).toUpperCase() + word.slice(1)
                      ).join(' ') || 'General'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground whitespace-pre-wrap leading-relaxed">
                    {getExcerpt(article.content)}
                  </p>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Badge variant="outline" className="pointer-events-none">
                    {article.read_time || '5'} min read
                  </Badge>
                  <Button 
                    variant="ghost" 
                    className="group/btn" 
                    onClick={() => setSelectedArticle(article)}
                  >
                    Read More
                    <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </main>

      <Dialog open={!!selectedArticle} onOpenChange={(open) => !open && setSelectedArticle(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <DialogTitle className="text-3xl">{selectedArticle?.title}</DialogTitle>
                <DialogDescription className="mt-2">
                  By {selectedArticle?.profiles.anonymous_name} •{' '}
                  {selectedArticle && formatDistanceToNow(new Date(selectedArticle.created_at), { addSuffix: true })}
                </DialogDescription>
              </div>
              {selectedArticle && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => toggleBookmark(selectedArticle.id)}
                >
                  {bookmarks.includes(selectedArticle.id) ? (
                    <BookmarkCheck className="w-5 h-5 text-primary" />
                  ) : (
                    <Bookmark className="w-5 h-5" />
                  )}
                </Button>
              )}
            </div>
            {selectedArticle?.category && (
              <div className="flex gap-2 mt-4">
                <Badge variant="secondary">
                  {selectedArticle.category.split('-').map(word => 
                    word.charAt(0).toUpperCase() + word.slice(1)
                  ).join(' ')}
                </Badge>
                <Badge variant="outline">
                  {selectedArticle.read_time || '5'} min read
                </Badge>
              </div>
            )}
          </DialogHeader>
          <div className="mt-6">
            <p className="text-foreground whitespace-pre-wrap leading-relaxed">
              {selectedArticle?.content}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Articles;
