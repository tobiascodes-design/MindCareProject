import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { Command, CommandInput } from '../components/ui/command';
import { Loader2, ArrowLeft, BookOpen, ChevronRight, Bookmark, BookmarkCheck, Filter } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const API_BASE = 'http://localhost:5000/api'; // Replace with your backend

const capitalizeWords = (str) =>
  str?.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ') || 'General';

const SkeletonCard = () => (
  <Card className="shadow-soft animate-pulse">
    <CardHeader>
      <CardTitle className="h-6 bg-gray-300 rounded w-3/4 mb-2" />
      <CardDescription className="h-4 bg-gray-200 rounded w-1/2" />
    </CardHeader>
    <CardContent>
      <div className="h-20 bg-gray-200 rounded" />
    </CardContent>
    <CardFooter>
      <div className="h-4 bg-gray-300 rounded w-1/6" />
    </CardFooter>
  </Card>
);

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
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  // Combined fetch for articles + bookmarks
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [articlesRes, bookmarksRes] = await Promise.all([
          axios.get(`${API_BASE}/articles`),
          axios.get(`${API_BASE}/bookmarks?userId=${user._id || user.id}`)
        ]);
        setArticles(articlesRes.data || []);
        setBookmarks(bookmarksRes.data?.map(b => b.article_id) || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const toggleBookmark = async (articleId) => {
    if (!user) return;

    const isBookmarked = bookmarks.includes(articleId);
    // Optimistic update
    setBookmarks(prev => isBookmarked ? prev.filter(id => id !== articleId) : [...prev, articleId]);

    try {
      if (isBookmarked) {
        await axios.delete(`${API_BASE}/bookmarks`, { data: { userId: user._id || user.id, articleId } });
      } else {
        await axios.post(`${API_BASE}/bookmarks`, { userId: user._id || user.id, articleId });
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
      // Revert on error
      setBookmarks(prev => isBookmarked ? [...prev, articleId] : prev.filter(id => id !== articleId));
    }
  };

  const filteredArticles = useMemo(() => {
    return articles.filter(article => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [articles, searchQuery, selectedCategory]);

  const getExcerpt = (content, maxLength = 200) => {
    if (!content) return '';
    if (content.length <= maxLength) return content;
    return content.substring(0, content.lastIndexOf(' ', maxLength)) + '...';
  };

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
          <Button variant="ghost" size="icon" onClick={() => navigate('/community')}>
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
            <CommandInput placeholder="Search articles..." value={searchQuery} onValueChange={setSearchQuery} />
          </Command>
          <div className="flex gap-2">
            <Button variant={selectedCategory === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory('all')}>
              <Filter className="w-4 h-4 mr-2" />
              All
            </Button>
            {['mental-health', 'self-care', 'relationships', 'wellness'].map(category => (
              <Button key={category} variant={selectedCategory === category ? 'default' : 'outline'} size="sm" onClick={() => setSelectedCategory(category)}>
                {capitalizeWords(category)}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        {filteredArticles.length === 0
          ? Array.from({ length: 3 }).map((_, idx) => <SkeletonCard key={idx} />)
          : filteredArticles.map(article => (
            <Card key={article.id || article._id} className="shadow-soft hover:shadow-medium transition-all group">
              <CardHeader>
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-2xl group-hover:text-primary transition-colors">{article.title}</CardTitle>
                    <CardDescription>
                      By {article.author || 'Anonymous'} • {formatDistanceToNow(new Date(article.created_at), { addSuffix: true })}
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); toggleBookmark(article.id || article._id); }}>
                    {bookmarks.includes(article.id || article._id) ? <BookmarkCheck className="w-5 h-5 text-primary" /> : <Bookmark className="w-5 h-5" />}
                  </Button>
                </div>
                {article.category && <div className="flex gap-2 mt-2"><Badge variant="secondary">{capitalizeWords(article.category)}</Badge></div>}
              </CardHeader>
              <CardContent>
                <p className="text-foreground whitespace-pre-wrap leading-relaxed">{getExcerpt(article.content)}</p>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Badge variant="outline" className="pointer-events-none">{article.read_time || '5'} min read</Badge>
                <Button variant="ghost" className="group/btn" onClick={() => setSelectedArticle(article)}>
                  Read More
                  <ChevronRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </CardFooter>
            </Card>
          ))}
      </main>

      <Dialog open={!!selectedArticle} onOpenChange={(open) => !open && setSelectedArticle(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <DialogTitle className="text-3xl">{selectedArticle?.title}</DialogTitle>
                <DialogDescription className="mt-2">
                  By {selectedArticle?.author || 'Anonymous'} • {selectedArticle && formatDistanceToNow(new Date(selectedArticle.created_at), { addSuffix: true })}
                </DialogDescription>
              </div>
              {selectedArticle && (
                <Button variant="ghost" size="icon" onClick={() => toggleBookmark(selectedArticle.id || selectedArticle._id)}>
                  {bookmarks.includes(selectedArticle.id || selectedArticle._id) ? <BookmarkCheck className="w-5 h-5 text-primary" /> : <Bookmark className="w-5 h-5" />}
                </Button>
              )}
            </div>
            {selectedArticle?.category && (
              <div className="flex gap-2 mt-4">
                <Badge variant="secondary">{capitalizeWords(selectedArticle.category)}</Badge>
                <Badge variant="outline">{selectedArticle.read_time || '5'} min read</Badge>
              </div>
            )}
          </DialogHeader>
          <div className="mt-6">
            <p className="text-foreground whitespace-pre-wrap leading-relaxed">{selectedArticle?.content}</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Articles;
