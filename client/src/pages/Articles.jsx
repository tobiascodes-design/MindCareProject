// src/pages/Articles.jsx
import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { Loader2, ArrowLeft, BookOpen, ChevronRight, Bookmark, BookmarkCheck, Filter, Search, Eye, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const API_BASE = 'http://localhost:5000/api';

const capitalizeWords = (str) =>
  str?.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ') || 'General';

// Highlight matching search query
const highlightText = (text, query) => {
  if (!query || !text) return text;
  const regex = new RegExp(`(${query})`, 'gi');
  return text.split(regex).map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-yellow-200 text-yellow-800">
        {part}
      </mark>
    ) : (
      part
    )
  );
};

const SkeletonCard = () => (
  <Card className="shadow-lg border-0 animate-pulse bg-white/80">
    <CardHeader className="pb-4">
      <CardTitle className="h-6 bg-gray-300 rounded w-3/4 mb-2" />
      <CardDescription className="h-4 bg-gray-200 rounded w-1/2" />
    </CardHeader>
    <CardContent className="pb-4">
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

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const articlesRes = await axios.get(`${API_BASE}/articles`);
        console.log('📦 /api/articles raw:', articlesRes.data);

        // Backend shape: { success, count, total, totalPages, currentPage, data: [...] }
        const articlesData = articlesRes.data?.data || [];
        console.log('✅ Parsed articles array:', articlesData);
        setArticles(articlesData);

        try {
          const bookmarksRes = await axios.get(`${API_BASE}/bookmarks?userId=${user._id || user.id}`);
          let bookmarksData = [];
          if (Array.isArray(bookmarksRes.data)) {
            bookmarksData = bookmarksRes.data.map(b => b.article_id || b.articleId || b._id);
          } else if (bookmarksRes.data?.data) {
            bookmarksData = bookmarksRes.data.data.map(b => b.article_id || b.articleId || b._id);
          }
          setBookmarks(bookmarksData);
        } catch {
          const savedBookmarks = localStorage.getItem(`bookmarks_${user._id}`);
          if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));
        }
      } catch (error) {
        console.error('Error fetching articles:', error);
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const toggleBookmark = async (articleId) => {
    if (!user) return;
    const isBookmarked = bookmarks.includes(articleId);
    const newBookmarks = isBookmarked
      ? bookmarks.filter(id => id !== articleId)
      : [...bookmarks, articleId];
    setBookmarks(newBookmarks);
    try {
      if (isBookmarked) {
        await axios.delete(`${API_BASE}/bookmarks`, { data: { userId: user._id || user.id, articleId } });
      } else {
        await axios.post(`${API_BASE}/bookmarks`, { userId: user._id || user.id, articleId });
      }
    } catch {
      localStorage.setItem(`bookmarks_${user._id}`, JSON.stringify(newBookmarks));
    }
  };

  const filteredArticles = useMemo(() => {
    if (!Array.isArray(articles)) return [];
    const query = searchQuery.trim().toLowerCase();

    return articles.filter(article => {
      const title = article.title?.toLowerCase() || '';
      const excerpt = article.excerpt?.toLowerCase() || '';
      const matchesSearch =
        query === '' || title.includes(query) || excerpt.includes(query);
      const matchesCategory =
        selectedCategory === 'all' || article.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [articles, searchQuery, selectedCategory]);

  const categoryColors = {
    'mental-health': 'from-purple-500 to-pink-500',
    'self-care': 'from-blue-500 to-cyan-500',
    'relationships': 'from-green-500 to-emerald-500',
    wellness: 'from-orange-500 to-red-500',
    default: 'from-gray-500 to-gray-700',
  };

  if (authLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your resources...</p>
        </div>
      </div>
    );

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Navbar */}
      <nav className="border-b border-purple-200/50 backdrop-blur-lg bg-white/70 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/community')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="relative">
              <BookOpen className="w-8 h-8 text-purple-600" />
              <Eye className="w-4 h-4 text-green-500 absolute -top-1 -right-1" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Mindcare Resources
              </h1>
              <p className="text-xs text-gray-500">Expert articles for your mental wellness</p>
            </div>
          </div>
        </div>
      </nav>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          You don’t have to go through this alone
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          These articles are written to gently explain mental health topics and offer practical steps you can try.
          They are not a replacement for professional care, but they can be a starting point when you’re feeling lost.
        </p>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Search & Filter */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-purple-100 mb-8 flex flex-col lg:flex-row gap-6">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              size="lg"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-xl ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                  : ''
              }`}
            >
              <Filter className="w-4 h-4 mr-2" />
              All Topics
            </Button>
            {['mental-health', 'self-care', 'relationships', 'wellness'].map((category) => (
              <Button
                key={category}
                size="lg"
                variant={selectedCategory === category ? 'default' : 'outline'}
                className={`rounded-xl ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                    : ''
                }`}
                onClick={() => setSelectedCategory(category)}
              >
                {capitalizeWords(category)}
              </Button>
            ))}
          </div>
        </div>
        <div className="mb-4 text-sm text-gray-700 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <p className="font-semibold">Important:</p>
          <p>
            The articles on Mindcare are for information and support only. They do not replace a diagnosis, therapy, or emergency help.
            If you are in immediate danger, feeling out of control, or thinking about self-harm, please contact local emergency services
            or a trusted adult right away.
          </p>
        </div>


        {/* Articles */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <div className="text-center py-16 bg-white/80 rounded-2xl border border-purple-100">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {searchQuery ? 'No articles found' : 'No articles available'}
            </h3>
            <p className="text-gray-500">
              {searchQuery
                ? 'Try adjusting your search terms'
                : 'Check back later for new resources'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => {
              const articleId = article._id || article.id;
              const categoryColor = categoryColors[article.category] || categoryColors.default;
              const displayDate = article.publishedAt || article.createdAt;

              return (
                <Card
                  key={articleId}
                  className="group cursor-pointer shadow-lg border-0 bg-white/80 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start gap-4 mb-3">
                      <Badge className={`bg-gradient-to-r ${categoryColor} text-white border-0`}>
                        {capitalizeWords(article.category)}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(articleId);
                        }}
                        className="rounded-full hover:bg-purple-50 transition-colors"
                        title={
                          bookmarks.includes(articleId)
                            ? 'Remove bookmark'
                            : 'Add bookmark'
                        }
                      >
                        {bookmarks.includes(articleId) ? (
                          <BookmarkCheck className="w-5 h-5 text-purple-600" />
                        ) : (
                          <Bookmark className="w-5 h-5 text-gray-400" />
                        )}
                      </Button>
                    </div>
                    <CardTitle className="text-xl font-bold line-clamp-2 group-hover:text-purple-600 transition-colors">
                      {highlightText(article.title, searchQuery)}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                      <span>By {article.author || 'Mindcare Team'}</span>
                      <span>•</span>
                      <span>
                        {displayDate
                          ? formatDistanceToNow(new Date(displayDate), { addSuffix: true })
                          : 'Recently'}
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <p className="text-gray-600 leading-relaxed line-clamp-3">
                      {highlightText(article.excerpt || article.content, searchQuery)}
                    </p>
                  </CardContent>
                  <CardFooter className="flex justify-between items-center pt-4 border-t border-gray-100 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {article.readingTime || 5} min read
                    </div>
                    <Button
                      variant="ghost"
                      className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-xl transition-all"
                      onClick={() => setSelectedArticle(article)}
                    >
                      Read More <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Article Detail Dialog */}
      <Dialog
        open={!!selectedArticle}
        onOpenChange={(open) => !open && setSelectedArticle(null)}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl bg-white">
          {selectedArticle && (
            <>
              <DialogHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-t-2xl p-8">
                <div className="flex justify-between items-start gap-6">
                  <div className="flex-1">
                    <DialogTitle className="text-3xl font-bold mb-4">
                      {highlightText(selectedArticle.title, searchQuery)}
                    </DialogTitle>
                    <DialogDescription className="text-purple-100 text-lg">
                      By {selectedArticle.author || 'Mindcare Team'} •{' '}
                      {selectedArticle.publishedAt || selectedArticle.createdAt
                        ? formatDistanceToNow(
                            new Date(
                              selectedArticle.publishedAt || selectedArticle.createdAt
                            ),
                            { addSuffix: true }
                          )
                        : 'Recently'}
                    </DialogDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => toggleBookmark(selectedArticle._id)}
                    className="text-white hover:bg-white/20 rounded-xl"
                    title={
                      bookmarks.includes(selectedArticle._id)
                        ? 'Remove bookmark'
                        : 'Add bookmark'
                    }
                  >
                    {bookmarks.includes(selectedArticle._id) ? (
                      <BookmarkCheck className="w-6 h-6" />
                    ) : (
                      <Bookmark className="w-6 h-6" />
                    )}
                  </Button>
                </div>
                <div className="flex gap-3 mt-6">
                  <Badge className="bg-white/20 text-white border-0 text-sm py-1 px-3">
                    {capitalizeWords(selectedArticle.category)}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="bg-white/10 text-white border-white/30 text-sm py-1 px-3"
                  >
                    <Clock className="w-3 h-3 mr-1" />{' '}
                    {selectedArticle.readingTime || 5} min read
                  </Badge>
                </div>
              </DialogHeader>
              <div className="p-8 prose prose-lg max-w-none text-gray-700">
                {highlightText(selectedArticle.content, searchQuery)}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Articles;
