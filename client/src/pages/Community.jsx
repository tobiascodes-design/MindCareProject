// src/pages/Community.jsx
import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useAuth } from '../hooks/useAuth';
import NewPost from '../components/NewPost';
import CommentSection from '../components/CommentSection';
import SupportReactions from '../components/SupportReactions';
import PrivateEncouragement from '../components/PrivateEncouragement';
import EmojiPicker from '../components/EmojiPicker';
import Navbar from '../components/Navbar';
import { 
  Loader2, Users, Trash2, Edit,
  Mail
} from 'lucide-react';
import { api } from '../integrations/api';
import ChatList from '../components/ui/ChatList';

const Community = () => {
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [chats, setChats] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [backendOnline, setBackendOnline] = useState(true);
  const [encouragementPost, setEncouragementPost] = useState(null);
  const [showEncouragement, setShowEncouragement] = useState(false);
  const [allGroups, setAllGroups] = useState([]);
  const [joiningGroup, setJoiningGroup] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const editTextareaRef = useRef(null);

  const insertEmoji = (emoji) => {
    const el = editTextareaRef.current;
    if (el) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const newVal = editContent.slice(0, start) + emoji + editContent.slice(end);
      setEditContent(newVal);
      setTimeout(() => { el.selectionStart = el.selectionEnd = start + emoji.length; el.focus(); }, 0);
    } else {
      setEditContent((c) => c + emoji);
    }
  };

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

    try {
      const [userChatsRes, allGroupsRes] = await Promise.all([
        api.get('/chat'),
        api.get('/chat/groups')
      ]);
      let chatsData = userChatsRes.data?.data || userChatsRes.data?.chats || [];
      const enhancedChats = chatsData.map(chat => ({
        ...chat,
        memberCount: chat.users?.length || 1,
        tags: chat.tags || ['support', 'wellness'],
        category: chat.category || 'general',
        privacy: chat.privacy || 'public'
      }));
      setChats(enhancedChats);
      setAllGroups(allGroupsRes.data?.data || []);
    } catch (err) {
      setError('Failed to fetch support groups. Please try again.');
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
    setJoiningGroup(chat._id);
    try {
      await api.post(`/chat/${chat._id}/join`);
      await fetchChats();
    } catch (err) {
      setError('Failed to join group.');
    } finally {
      setJoiningGroup(null);
    }
  }, [user, navigate, fetchChats]);

  // -------------------------
  // Create/Delete Posts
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

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.delete(`/posts/${postId}`);
      setPosts(prev => prev.filter(post => post._id !== postId));
    } catch {
      setError('Failed to delete post.');
    }
  };

  const handleEditPost = async (postId) => {
    if (!editContent.trim()) return;
    try {
      await api.put(`/posts/${postId}`, { content: editContent.trim() });
      setPosts(prev => prev.map(p => p._id === postId ? { ...p, content: editContent.trim() } : p));
      setEditingPostId(null);
      setEditContent('');
    } catch {
      setError('Failed to edit post.');
    }
  };

  const isPostOwner = (post) => {
    const userId = user._id || user.id || user.userId;
    const postUserId = post.userId?._id || post.userId;
    return String(postUserId) === String(userId);
  };

  const handleReactionUpdate = (postId, reactions, userReactions) => {
    setPosts(prev => prev.map(post =>
      post._id === postId ? { ...post, supportReactions: Object.entries(reactions).flatMap(([type, data]) => data.users.map(u => ({ user: u, type }))), _userReactions: userReactions } : post
    ));
  };

  const openEncouragement = (post) => {
    setEncouragementPost(post);
    setShowEncouragement(true);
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
    <div className="min-h-screen bg-[#f8fafc]">
      <Navbar activePage="community" />
      <div className="pt-20">
      {/* TAB NAV */}
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="flex justify-center gap-3">
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
              activeTab === 'posts'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-200'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-purple-300 hover:text-purple-600'
            }`}
          >
            Community Posts
          </button>
          <button
            onClick={() => setActiveTab('chats')}
            className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${
              activeTab === 'chats'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-200'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-purple-300 hover:text-purple-600'
            }`}
          >
            Support Groups
          </button>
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
              posts.map(post => {
                const postReactions = {};
                const userReactionTypes = [];
                (post.supportReactions || []).forEach(r => {
                  if (!postReactions[r.type]) postReactions[r.type] = { count: 0, users: [] };
                  postReactions[r.type].count++;
                  postReactions[r.type].users.push(r.user);
                });
                if (post._userReactions) {
                  userReactionTypes.push(...post._userReactions);
                }

                return (
                  <div key={post._id} className="bg-white p-5 rounded-xl shadow-sm space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="text-sm text-purple-600 font-medium mb-2">
                          {post.userId?.anonymousName || 'Anonymous'}
                        </p>
                        {editingPostId === post._id ? (
                          <div className="space-y-2">
                          <textarea
                            ref={editTextareaRef}
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full p-2 border border-purple-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-purple-200"
                            rows={3}
                            maxLength={1000}
                            autoFocus
                          />
                          <div className="flex items-center gap-2">
                            <EmojiPicker onSelect={insertEmoji} />
                            <span className="text-xs text-gray-400">{editContent.length}/1000</span>
                          </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditPost(post._id)}
                                className="px-3 py-1 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => { setEditingPostId(null); setEditContent(''); }}
                                className="px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded-lg hover:bg-gray-300"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-gray-700 whitespace-pre-wrap">{post.content}</p>
                        )}
                      </div>
                      {isPostOwner(post) && editingPostId !== post._id && (
                        <div className="flex gap-1 ml-3 flex-shrink-0">
                          <button
                            onClick={() => { setEditingPostId(post._id); setEditContent(post.content); }}
                            className="p-2 text-purple-500 hover:bg-purple-50 rounded-lg transition-colors"
                            title="Edit post"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeletePost(post._id)}
                            className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete post"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <SupportReactions
                      postId={post._id}
                      reactions={postReactions}
                      userReactions={userReactionTypes}
                      onReactionUpdate={(reactions, userReactions) => handleReactionUpdate(post._id, reactions, userReactions)}
                    />

                    <div className="flex items-center gap-4 pt-1 border-t border-gray-100">
                      <span className="text-sm text-gray-500">💖 {post.likes || 0} likes</span>
                      {!isPostOwner(post) && (
                        <button
                          onClick={() => openEncouragement(post)}
                          className="flex items-center gap-1 text-sm text-gray-500 hover:text-pink-500 transition-colors"
                        >
                          <Mail className="w-4 h-4" />
                          Send encouragement
                        </button>
                      )}
                    </div>

                    <CommentSection postId={post._id} currentUserId={user._id || user.id} />
                  </div>
                );
              })
            }
          </>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Support Groups</h2>
            </div>
            {error && <div className="bg-red-100 text-red-700 p-3 rounded-xl">{error}</div>}

            {chats.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4 text-gray-700">Your Groups</h3>
                <ChatList chats={chats} loading={false} onJoinChat={(chat) => navigate(`/chat/${chat._id}`)} />
              </div>
            )}

            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-700">Discover Support Groups</h3>
              {loading ? <Loader2 className="w-8 h-8 animate-spin mx-auto" /> : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {allGroups.filter(g => !chats.find(c => c._id === g._id)).map(group => (
                    <div key={group._id} className="bg-white/80 backdrop-blur-sm border border-purple-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-lg">
                          {group.category === 'anxiety' && '💭'}
                          {group.category === 'depression' && '🌧️'}
                          {group.category === 'stress' && '🍃'}
                          {group.category === 'mindfulness' && '🧘'}
                          {group.category === 'relationships' && '💑'}
                          {group.category === 'self-care' && '💖'}
                          {group.category === 'trauma' && '🕊️'}
                          {group.category === 'addiction' && '🌟'}
                          {group.category === 'parenting' && '👨‍👩‍👧‍👦'}
                          {group.category === 'work-life' && '⚖️'}
                          {!['anxiety','depression','stress','mindfulness','relationships','self-care','trauma','addiction','parenting','work-life'].includes(group.category) && '💜'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-800 truncate">{group.chatName}</h4>
                          <span className="text-xs text-gray-500 capitalize">{group.category} • {group.memberCount} members</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{group.description}</p>
                      {group.tags && group.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {group.tags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">#{tag}</span>
                          ))}
                        </div>
                      )}
                      <Button
                        onClick={() => handleJoinChat(group)}
                        disabled={joiningGroup === group._id}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl"
                      >
                        {joiningGroup === group._id ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <Users className="w-4 h-4 mr-2" />
                        )}
                        {group.isMember ? 'Enter Group' : 'Join Group'}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* PRIVATE ENCOURAGEMENT MODAL */}
      {encouragementPost && (
        <PrivateEncouragement
          postId={encouragementPost._id}
          postAuthorName={encouragementPost.userId?.anonymousName}
          isOwnPost={isPostOwner(encouragementPost)}
          open={showEncouragement}
          onClose={() => { setShowEncouragement(false); setEncouragementPost(null); }}
        />
      )}
      </div>
    </div>
  );
};

export default Community;
