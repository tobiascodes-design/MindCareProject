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

  // -------------------------
  // Backend Connection Check
  // -------------------------
  const checkBackendConnection = useCallback(async () => {
    try {
      await api.get('/chat');
      setBackendOnline(true);
    } catch (err) {
      setBackendOnline(false);
      setError('Backend server is not running. Please start your backend server.');
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    checkBackendConnection();
  }, [checkBackendConnection]);

  // -------------------------
  // Fetch Posts
  // -------------------------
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

  // -------------------------
  // Fetch Chats / Groups
  // -------------------------
  const fetchChats = useCallback(async () => {
    if (!backendOnline) return;

    setChatsLoading(true);
    try {
      const response = await api.get('/chat');
      let chatsData = response.data?.data || response.data?.chats || [];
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

  useEffect(() => {
    if (!user || !backendOnline) return;
    if (activeTab === 'posts') fetchPosts();
    else fetchChats();
  }, [user, activeTab, fetchPosts, fetchChats, backendOnline]);

  // -------------------------
  // Join Chat
  // -------------------------
  const handleJoinChat = useCallback(async (chat) => {
    if (!user) return navigate('/login');
    navigate(`/chat/${chat._id}`);
  }, [user, navigate]);

  // -------------------------
  // Create Support Group
  // -------------------------
  const handleCreateGroup = async () => {
    if (!backendOnline) return setError('Backend server is offline.');
    if (!groupForm.name.trim() || !groupForm.description.trim() || !groupForm.category) {
      setError('Name, description, and category required.');
      return;
    }
    setCreatingGroup(true);
    setError(null);
    try {
      const userId = user._id || user.id || user.userId;
      if (!userId) return setError('User ID not found.');
      const groupData = {
        name: groupForm.name.trim(),
        description: groupForm.description.trim(),
        privacy: groupForm.privacy,
        category: groupForm.category,
        tags: groupForm.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        rules: groupForm.rules.trim() || 'Be respectful and supportive of all members.',
        maxMembers: groupForm.maxMembers,
        createdBy: userId,
        members: [userId]
      };
      await api.post('/chat', groupData);
      await fetchChats();
      setShowCreateGroup(false);
      setError('Support group created successfully!');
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
      setError(errorData?.message || errorData?.error || 'Failed to create support group.');
    } finally {
      setCreatingGroup(false);
    }
  };

  // -------------------------
  // Create/Edit/Delete Posts
  // -------------------------
  const handleCreatePost = async (content) => {
    if (!backendOnline) return setError('Backend server offline.');
    try {
      await api.post('/posts', { content: content.trim(), userId: user._id });
      fetchPosts();
    } catch {
      setError('Failed to create post.');
    }
  };

  const handleEditPost = async (postId) => {
    if (!editContent.trim()) return setError('Post content cannot be empty');
    try {
      await api.put(`/posts/${postId}`, { content: editContent.trim() });
      setPosts(prev => prev.map(post => post._id === postId ? { ...post, content: editContent.trim() } : post));
      setEditingPost(null);
      setEditContent('');
    } catch {
      setError('Failed to edit post.');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.delete(`/posts/${postId}`);
      setPosts(prev => prev.filter(post => post._id !== postId));
    } catch {
      setError('Failed to delete post.');
    }
  };

  const startEditing = (post) => {
    setEditingPost(post._id);
    setEditContent(post.content);
  };
  const cancelEditing = () => { setEditingPost(null); setEditContent(''); };
  const isPostOwner = (post) => {
    const userId = user._id || user.id || user.userId;
    return post.author?._id === userId || post.userId === userId || post.createdBy === userId;
  };

  // -------------------------
  // Render
  // -------------------------
  if (authLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <Loader2 className="w-12 h-12 animate-spin text-purple-600" />
    </div>
  );
  if (!user) return <Button onClick={() => navigate('/login')}>Go to Login</Button>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* TAB NAV */}
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="flex justify-center gap-4">
          <Button onClick={() => setActiveTab('posts')} className={activeTab==='posts'?'bg-purple-600 text-white':'bg-white'}>Community Posts</Button>
          <Button onClick={() => setActiveTab('chats')} className={activeTab==='chats'?'bg-purple-600 text-white':'bg-white'}>Support Groups</Button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="container mx-auto px-4 py-6 max-w-6xl space-y-6">
        {activeTab === 'posts' ? (
          <>
            <NewPost onPostCreated={handleCreatePost} />
            {error && <div className="bg-red-100 text-red-700 p-3 rounded-xl">{error}</div>}
            {loading ? <Loader2 className="w-8 h-8 animate-spin mx-auto" /> :
              posts.length===0 ? <p className="text-center">No posts yet</p> :
              posts.map(post => (
                <div key={post._id} className="bg-white p-4 rounded-xl shadow-sm space-y-2">
                  <div className="flex justify-between">
                    <p className="text-gray-700">{post.content}</p>
                    {isPostOwner(post) && (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => startEditing(post)}>Edit</Button>
                        <Button size="sm" onClick={() => handleDeletePost(post._id)}>Delete</Button>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-4 text-sm text-gray-500">
                    <span>💖 {post.likes || 0} supports</span>
                    <span>💬 {post.comments?.length || 0} responses</span>
                  </div>
                </div>
              ))
            }
          </>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Support Groups</h2>
              <Button onClick={() => setShowCreateGroup(true)} className="bg-purple-600 text-white">Create Support Group</Button>
            </div>
            {error && <div className="bg-red-100 text-red-700 p-3 rounded-xl">{error}</div>}
            {chatsLoading ? <Loader2 className="w-8 h-8 animate-spin mx-auto" /> :
              <ChatList chats={chats} loading={chatsLoading} onJoinChat={handleJoinChat} />
            }
          </>
        )}
      </main>

      {/* CREATE GROUP MODAL */}
      <Dialog open={showCreateGroup} onOpenChange={setShowCreateGroup}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Support Group</DialogTitle>
            <DialogDescription>Build a safe space for community support</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Input placeholder="Group Name" value={groupForm.name} onChange={e => setGroupForm({...groupForm,name:e.target.value})}/>
            <Textarea placeholder="Description" value={groupForm.description} onChange={e => setGroupForm({...groupForm,description:e.target.value})}/>
            <select value={groupForm.category} onChange={e => setGroupForm({...groupForm,category:e.target.value})}>
              <option value="">Select Category</option>
              {groupCategories.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}
            </select>
            <Input placeholder="Tags" value={groupForm.tags} onChange={e => setGroupForm({...groupForm,tags:e.target.value})}/>
            <Textarea placeholder="Rules" value={groupForm.rules} onChange={e => setGroupForm({...groupForm,rules:e.target.value})}/>
            <Input type="number" placeholder="Max Members" value={groupForm.maxMembers} onChange={e => setGroupForm({...groupForm,maxMembers:parseInt(e.target.value)||50})}/>

            <div className="flex gap-3">
              <Button onClick={handleCreateGroup} disabled={creatingGroup}>Create Group</Button>
              <Button variant="outline" onClick={()=>setShowCreateGroup(false)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Community;
