// src/pages/Community.jsx
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import NewPost from '../components/NewPost';
import { 
  Loader2, MessageCircle, BookOpen, LogOut, Users, Edit, Trash2, Server, 
  Heart, Plus, Calendar, Shield, X, Lock, Globe, Users as UsersIcon, 
  Target, BookText, Hash, Send, MoreVertical
} from 'lucide-react';
import { api } from '../integrations/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import ChatList from '../components/ui/ChatList';

const Community = () => {
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const [chatsLoading, setChatsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [backendOnline, setBackendOnline] = useState(true);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [creatingGroup, setCreatingGroup] = useState(false);
  const [groupForm, setGroupForm] = useState({
    name: '',
    description: '',
    privacy: 'public',
    category: '',
    tags: '',
    rules: '',
    maxMembers: 50
  });

  // Check backend connectivity
  const checkBackendConnection = useCallback(async () => {
    try {
      await api.get('/chat');
      setBackendOnline(true);
    } catch (err) {
      setBackendOnline(false);
      setError('Backend server is not running. Please start your backend server.');
    }
  }, []);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  // Check backend on component mount
  useEffect(() => {
    checkBackendConnection();
  }, [checkBackendConnection]);

  // Fetch posts from backend
  const fetchPosts = useCallback(async () => {
    if (!backendOnline) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/posts');
      setPosts(response.data.data || []);
    } catch (err) {
      setError('Failed to fetch posts. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [backendOnline]);

  // Fetch chats from backend
  const fetchChats = useCallback(async () => {
    if (!backendOnline) return;
    
    setChatsLoading(true);
    try {
      const response = await api.get('/chat');
      
      let chatsData = [];
      if (Array.isArray(response.data)) {
        chatsData = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        chatsData = response.data.data;
      } else if (response.data?.chats) {
        chatsData = response.data.chats;
      }
      
      // Enhance chat data with additional properties for display
      const enhancedChats = chatsData.map(chat => ({
        ...chat,
        memberCount: chat.users?.length || 1,
        tags: chat.tags || ['support', 'wellness'],
        category: chat.category || 'general',
        privacy: chat.privacy || 'public'
      }));
      
      setChats(enhancedChats);
    } catch (err) {
      setError('Failed to fetch support groups. Please try again.');
    } finally {
      setChatsLoading(false);
    }
  }, [backendOnline]);

  // Load data based on active tab
  useEffect(() => {
    if (!user || !backendOnline) return;
    
    if (activeTab === 'posts') {
      fetchPosts();
    } else {
      fetchChats();
    }
  }, [user, activeTab, fetchPosts, fetchChats, backendOnline]);

  // SIMPLIFIED JOIN CHAT FUNCTION - ALWAYS NAVIGATE DIRECTLY
  const handleJoinChat = useCallback(async (chat) => {
    if (!user) {
      navigate('/login');
      return;
    }

    console.log('Navigating to chat:', chat._id, 'Name:', chat.name);
    
    // For private groups, show message but still allow navigation
    if (chat.privacy === 'private') {
      setError('Private group - You may need admin approval to participate');
      // Still navigate after a short delay
      setTimeout(() => {
        navigate(`/chat/${chat._id}`);
      }, 2000);
      return;
    }

    // For public groups, navigate directly immediately
    navigate(`/chat/${chat._id}`);
  }, [user, navigate]);

  // CREATE SUPPORT GROUP
  const handleCreateGroup = async () => {
    if (!backendOnline) {
      setError('Backend server is not running. Please start your backend server.');
      return;
    }
    
    // Validation
    if (!groupForm.name.trim()) {
      setError('Group name is required');
      return;
    }
    
    if (!groupForm.description.trim()) {
      setError('Group description is required');
      return;
    }
    
    if (groupForm.description.length < 20) {
      setError('Description should be at least 20 characters long');
      return;
    }
    
    if (!groupForm.category) {
      setError('Please select a category for your support group');
      return;
    }

    setCreatingGroup(true);
    setError(null);
    
    try {
      const userId = user._id || user.id || user.userId;
      
      if (!userId) {
        setError('Cannot create group: No user ID available.');
        return;
      }
      
      const groupData = {
        name: groupForm.name.trim(),
        description: groupForm.description.trim(),
        privacy: groupForm.privacy,
        category: groupForm.category,
        tags: groupForm.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        rules: groupForm.rules.trim() || 'Be respectful and supportive of all members.',
        maxMembers: groupForm.maxMembers,
        createdBy: userId,
        members: [userId]
      };
      
      await api.post('/chat', groupData);
      
      // Refresh chats list
      await fetchChats();
      setShowCreateGroup(false);
      setError('Support group created successfully!');
      
      // Reset form
      setGroupForm({
        name: '',
        description: '',
        privacy: 'public',
        category: '',
        tags: '',
        rules: '',
        maxMembers: 50
      });
      
    } catch (err) {
      const errorData = err.response?.data;
      let errorMessage = 'Failed to create support group';
      
      if (errorData?.message) {
        errorMessage = errorData.message;
      } else if (errorData?.error) {
        errorMessage = errorData.error;
      }
      
      setError(errorMessage);
    } finally {
      setCreatingGroup(false);
    }
  };

  // CREATE POST
  const handleCreatePost = async (content) => {
    if (!backendOnline) {
      setError('Backend server is not running. Please start your backend server.');
      return;
    }

    try {
      await api.post('/posts', {
        content: content.trim(),
        userId: user._id
      });

      fetchPosts();
      setError(null);
    } catch (err) {
      setError('Failed to create post. Please try again.');
    }
  };

  // EDIT POST
  const handleEditPost = async (postId) => {
    if (!editContent.trim()) {
      setError('Post content cannot be empty');
      return;
    }

    if (!backendOnline) {
      setError('Backend server is not running. Please start your backend server.');
      return;
    }

    try {
      await api.put(`/posts/${postId}`, {
        content: editContent.trim()
      });

      setPosts(prev => prev.map(post => 
        post._id === postId ? { ...post, content: editContent.trim() } : post
      ));

      setEditingPost(null);
      setEditContent('');
      setError(null);
    } catch (err) {
      setError('Failed to edit post. Please try again.');
    }
  };

  // DELETE POST
  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    if (!backendOnline) {
      setError('Backend server is not running. Please start your backend server.');
      return;
    }

    try {
      await api.delete(`/posts/${postId}`);

      setPosts(prev => prev.filter(post => post._id !== postId));
      setError(null);
    } catch (err) {
      setError('Failed to delete post. Please try again.');
    }
  };

  // START EDITING POST
  const startEditing = (post) => {
    setEditingPost(post._id);
    setEditContent(post.content);
  };

  // CANCEL EDITING
  const cancelEditing = () => {
    setEditingPost(null);
    setEditContent('');
  };

  // Check if user owns the post
  const isPostOwner = (post) => {
    const userId = user._id || user.id || user.userId;
    if (!userId) return false;
    
    return post.author?._id === userId || post.userId === userId || post.createdBy === userId;
  };

  // TEST BACKEND CONNECTION
  const testBackendConnection = async () => {
    await checkBackendConnection();
    if (backendOnline) {
      setError('Backend is online!');
      if (activeTab === 'posts') fetchPosts();
      else fetchChats();
    }
  };

  // Group categories
  const groupCategories = [
    { value: 'anxiety', label: 'Anxiety Support', icon: '💭' },
    { value: 'depression', label: 'Depression Support', icon: '🌧️' },
    { value: 'stress', label: 'Stress Management', icon: '🍃' },
    { value: 'mindfulness', label: 'Mindfulness & Meditation', icon: '🧘' },
    { value: 'relationships', label: 'Relationship Support', icon: '💑' },
    { value: 'self-care', label: 'Self-Care Strategies', icon: '💖' },
    { value: 'trauma', label: 'Trauma Recovery', icon: '🕊️' },
    { value: 'addiction', label: 'Addiction Recovery', icon: '🌟' },
    { value: 'parenting', label: 'Parenting & Family', icon: '👨‍👩‍👧‍👦' },
    { value: 'work-life', label: 'Work-Life Balance', icon: '⚖️' }
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading authentication...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="text-center bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-purple-100 shadow-lg">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Authentication Error</h2>
          <p className="text-gray-600 mb-4">User not authenticated.</p>
          <Button 
            onClick={() => navigate('/login')}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Navigation */}
      <nav className="border-b border-purple-200/50 backdrop-blur-lg bg-white/70 shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Heart className="w-8 h-8 text-purple-600" />
              <Users className="w-4 h-4 text-pink-500 absolute -bottom-1 -right-1" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Mindcare Community
              </h1>
              <p className="text-xs text-gray-500">Support, share, and grow together</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={() => navigate('/articles')} 
              variant="ghost" 
              size="sm"
              className="rounded-xl hover:bg-purple-50 transition-colors"
            >
              <BookOpen className="w-4 h-4 mr-2" /> Resources
            </Button>
            <Button 
              onClick={signOut} 
              variant="outline" 
              size="sm"
              className="rounded-xl border-purple-200 hover:border-purple-300 transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" /> Sign Out
            </Button>
          </div>
        </div>
      </nav>

      {/* Backend Status Banner */}
      {!backendOnline && (
        <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white py-4 shadow-lg">
          <div className="container mx-auto px-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Server className="w-6 h-6" />
              <div>
                <span className="font-semibold">Backend Server Offline</span>
                <p className="text-red-100 text-sm">Community features limited</p>
              </div>
            </div>
            <Button onClick={testBackendConnection} variant="secondary" size="sm" className="bg-white/20 hover:bg-white/30">
              <Loader2 className="w-4 h-4 mr-2" />
              Retry Connection
            </Button>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-2 border border-purple-100 shadow-sm">
          <div className="flex">
            <button
              className={`flex items-center px-6 py-3 font-medium rounded-xl transition-all duration-300 flex-1 justify-center ${
                activeTab === 'posts'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                  : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
              }`}
              onClick={() => setActiveTab('posts')}
            >
              <MessageCircle className="w-5 h-5 mr-3" />
              Community Posts
            </button>
            <button
              className={`flex items-center px-6 py-3 font-medium rounded-xl transition-all duration-300 flex-1 justify-center ${
                activeTab === 'chats'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                  : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
              }`}
              onClick={() => setActiveTab('chats')}
            >
              <Users className="w-5 h-5 mr-3" />
              Support Groups
            </button>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-6 max-w-6xl space-y-6">
        {!backendOnline ? (
          <div className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-2xl border border-purple-100 shadow-lg">
            <Server className="w-20 h-20 text-red-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-red-600 mb-4">Connection Required</h2>
            <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
              Please start your backend server to access the full Mindcare Community experience.
            </p>
            <Button 
              onClick={testBackendConnection} 
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 px-8 py-3 text-lg"
            >
              <Loader2 className="w-5 h-5 mr-2" />
              Retry Connection
            </Button>
          </div>
        ) : activeTab === 'posts' ? (
          <>
            {/* New Post */}
            <NewPost onPostCreated={handleCreatePost} />

            {/* Posts List */}
            <div className="space-y-6">
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-2xl backdrop-blur-sm">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                </div>
              ) : posts.length === 0 ? (
                <div className="text-center py-16 bg-white/80 backdrop-blur-sm rounded-2xl border border-purple-100">
                  <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No posts yet</h3>
                  <p className="text-gray-500">Be the first to share your journey!</p>
                </div>
              ) : (
                posts.map((post) => (
                  <div key={post._id} className="bg-white/80 backdrop-blur-sm border border-purple-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
                    {/* Post Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-lg shadow-sm">
                          {post.author?.name?.[0] || post.user?.name?.[0] || 'U'}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">
                            {post.author?.name || post.user?.name || 'Community Member'}
                          </p>
                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(post.createdAt).toLocaleDateString()} at{' '}
                            {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                      
                      {/* Edit/Delete Menu */}
                      {isPostOwner(post) && (
                        <div className="relative group">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 w-9 p-0 rounded-lg hover:bg-purple-50 transition-colors"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-600" />
                          </Button>
                          <div className="absolute right-0 top-full mt-1 bg-white border border-purple-100 rounded-xl shadow-lg py-2 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                            <button
                              onClick={() => startEditing(post)}
                              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 w-full text-left"
                            >
                              <Edit className="w-4 h-4" />
                              Edit Post
                            </button>
                            <button
                              onClick={() => handleDeletePost(post._id)}
                              className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete Post
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Post Content */}
                    {editingPost === post._id ? (
                      <div className="space-y-4">
                        <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full p-4 border border-purple-200 rounded-xl resize-none focus:border-purple-400 focus:ring-2 focus:ring-purple-200 transition-all"
                          rows="4"
                          placeholder="Share your thoughts..."
                        />
                        <div className="flex gap-3">
                          <Button 
                            onClick={() => handleEditPost(post._id)}
                            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                          >
                            <Send className="w-4 h-4 mr-2" />
                            Save Changes
                          </Button>
                          <Button 
                            onClick={cancelEditing}
                            variant="outline"
                            className="border-purple-200 hover:border-purple-300"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-lg">{post.content}</p>
                    )}

                    {/* Post Stats */}
                    <div className="flex gap-6 mt-4 text-sm text-gray-500 pt-4 border-t border-gray-100">
                      <span className="flex items-center gap-1">💖 {post.likes || 0} supports</span>
                      <span className="flex items-center gap-1">💬 {post.comments?.length || 0} responses</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            {/* Support Groups Section */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Support Groups</h2>
                <p className="text-gray-500">Find your community and get the support you need</p>
              </div>
              <Button 
                onClick={() => setShowCreateGroup(true)}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Support Group
              </Button>
            </div>

            {/* Support Groups List */}
            <div className="space-y-6">
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-2xl backdrop-blur-sm">
                  {error}
                </div>
              )}

              {chatsLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
                </div>
              ) : chats.length === 0 ? (
                <div className="text-center py-16 bg-white/80 backdrop-blur-sm rounded-2xl border border-purple-100">
                  <Users className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-600 mb-2">No Support Groups Yet</h3>
                  <p className="text-gray-500 mb-6">Be the first to create a supportive community space</p>
                  <Button 
                    onClick={() => setShowCreateGroup(true)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Group
                  </Button>
                </div>
              ) : (
                <ChatList chats={chats} loading={chatsLoading} onJoinChat={handleJoinChat} />
              )}
            </div>

            {/* Community Guidelines */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-100 mt-8">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-6 h-6 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">Community Guidelines</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-pink-500" />
                  <span>Be kind and compassionate</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span>Respect privacy and boundaries</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-500" />
                  <span>Support each other's journeys</span>
                </div>
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-blue-500" />
                  <span>Share experiences, not advice</span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Create Support Group Modal */}
      <Dialog open={showCreateGroup} onOpenChange={setShowCreateGroup}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border-0 shadow-2xl">
          <DialogHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-t-2xl p-6">
            <DialogTitle className="flex items-center gap-3 text-white text-2xl">
              <Users className="w-6 h-6" />
              Create Support Group
            </DialogTitle>
            <DialogDescription className="text-purple-100 text-lg">
              Build a safe space for community support and connection
            </DialogDescription>
          </DialogHeader>

          <div className="p-6 space-y-6">
            {/* Group Name */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Hash className="w-4 h-4 text-purple-600" />
                Group Name *
              </label>
              <Input
                value={groupForm.name}
                onChange={(e) => setGroupForm({...groupForm, name: e.target.value})}
                placeholder="e.g., Anxiety Support Circle, Mindfulness Meditation Group"
                className="rounded-xl border-purple-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200"
              />
              <p className="text-xs text-gray-500">Choose a clear, welcoming name for your support group</p>
            </div>

            {/* Group Description */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <BookText className="w-4 h-4 text-purple-600" />
                Group Description *
              </label>
              <Textarea
                value={groupForm.description}
                onChange={(e) => setGroupForm({...groupForm, description: e.target.value})}
                placeholder="Describe the purpose of this group, what members can expect, and the type of support offered..."
                rows={4}
                className="rounded-xl border-purple-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200 resize-none"
              />
              <p className="text-xs text-gray-500">Minimum 20 characters. Be clear about the group's focus and values.</p>
            </div>

            {/* Privacy Settings */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-600" />
                Privacy Settings *
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setGroupForm({...groupForm, privacy: 'public'})}
                  className={`p-4 border-2 rounded-xl text-left transition-all ${
                    groupForm.privacy === 'public' 
                      ? 'border-purple-500 bg-purple-50' 
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <Globe className="w-5 h-5 text-blue-500 mb-2" />
                  <div className="font-medium text-gray-800">Public</div>
                  <div className="text-sm text-gray-500 mt-1">Anyone can find and join</div>
                </button>
                <button
                  type="button"
                  onClick={() => setGroupForm({...groupForm, privacy: 'private'})}
                  className={`p-4 border-2 rounded-xl text-left transition-all ${
                    groupForm.privacy === 'private' 
                      ? 'border-purple-500 bg-purple-50' 
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <Lock className="w-5 h-5 text-purple-500 mb-2" />
                  <div className="font-medium text-gray-800">Private</div>
                  <div className="text-sm text-gray-500 mt-1">Membership by approval only</div>
                </button>
              </div>
            </div>

            {/* Category Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Target className="w-4 h-4 text-purple-600" />
                Focus Area *
              </label>
              <select
                value={groupForm.category}
                onChange={(e) => setGroupForm({...groupForm, category: e.target.value})}
                className="w-full rounded-xl border border-purple-200 bg-white px-3 py-2 text-sm focus:border-purple-400 focus:ring-2 focus:ring-purple-200"
              >
                <option value="">Select a focus area...</option>
                {groupCategories.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.icon} {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Hash className="w-4 h-4 text-purple-600" />
                Tags
              </label>
              <Input
                value={groupForm.tags}
                onChange={(e) => setGroupForm({...groupForm, tags: e.target.value})}
                placeholder="e.g., anxiety, coping, mindfulness, support (separate with commas)"
                className="rounded-xl border-purple-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200"
              />
              <p className="text-xs text-gray-500">Help others find your group with relevant tags</p>
            </div>

            {/* Group Rules */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Shield className="w-4 h-4 text-purple-600" />
                Group Rules
              </label>
              <Textarea
                value={groupForm.rules}
                onChange={(e) => setGroupForm({...groupForm, rules: e.target.value})}
                placeholder="Set clear guidelines for group behavior. Example: Be respectful, no judgment, maintain confidentiality..."
                rows={3}
                className="rounded-xl border-purple-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200 resize-none"
              />
            </div>

            {/* Member Limit */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <UsersIcon className="w-4 h-4 text-purple-600" />
                Maximum Members
              </label>
              <Input
                type="number"
                value={groupForm.maxMembers}
                onChange={(e) => setGroupForm({...groupForm, maxMembers: parseInt(e.target.value) || 50})}
                min="5"
                max="500"
                className="rounded-xl border-purple-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-200"
              />
              <p className="text-xs text-gray-500">Smaller groups (under 50) often foster deeper connections</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t border-gray-200">
              <Button
                onClick={handleCreateGroup}
                disabled={creatingGroup || !groupForm.name.trim() || !groupForm.description.trim() || !groupForm.category}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl py-3 text-lg font-semibold"
              >
                {creatingGroup ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Creating Group...
                  </>
                ) : (
                  'Create Support Group'
                )}
              </Button>
              <Button
                onClick={() => setShowCreateGroup(false)}
                variant="outline"
                className="rounded-xl border-purple-200 hover:border-purple-300"
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Community;