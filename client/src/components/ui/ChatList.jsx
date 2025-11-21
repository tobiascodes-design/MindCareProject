// src/components/ui/ChatList.jsx
import { Button } from './button';
import { useNavigate } from 'react-router-dom';
import { Users, Lock, Globe, MessageCircle, Calendar, Heart, Shield } from 'lucide-react';

export const ChatList = ({ chats = [], loading = false, onJoinChat }) => {
  const navigate = useNavigate();

  const handleJoinChat = async (chat) => {
    console.log('Join button clicked for chat:', chat._id, 'Name:', chat.name);
    if (onJoinChat) {
      await onJoinChat(chat);
    } else {
      // Fallback navigation
      navigate(`/chat/${chat._id}`);
    }
  };

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="bg-white/80 backdrop-blur-sm border border-purple-100 rounded-2xl p-6 shadow-sm animate-pulse">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
            <div className="space-y-2 mb-4">
              <div className="h-3 bg-gray-200 rounded w-full"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
            <div className="h-9 bg-gray-200 rounded-xl"></div>
          </div>
        ))}
      </div>
    );
  }

  if (chats.length === 0) {
    return (
      <div className="text-center py-16 bg-white/80 backdrop-blur-sm rounded-2xl border border-purple-100">
        <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-600 mb-2">No Support Groups Yet</h3>
        <p className="text-gray-500 mb-4">Be the first to create a supportive community space</p>
        <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
          <Shield className="w-4 h-4" />
          <span>Safe spaces for meaningful connections</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {chats.map(chat => (
        <div 
          key={chat._id} 
          className="bg-white/80 backdrop-blur-sm border border-purple-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 group"
        >
          {/* Header with Privacy Badge */}
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              chat.privacy === 'private' 
                ? 'bg-gradient-to-br from-purple-500 to-pink-500' 
                : 'bg-gradient-to-br from-blue-500 to-cyan-500'
            }`}>
              {chat.privacy === 'private' ? (
                <Lock className="w-6 h-6 text-white" />
              ) : (
                <Globe className="w-6 h-6 text-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800 truncate group-hover:text-purple-600 transition-colors">
                {chat.name || chat.chatName || `Support Group ${chat._id?.slice(-4) || ''}`}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs px-2 py-1 rounded-full capitalize ${
                  chat.privacy === 'private' 
                    ? 'bg-purple-100 text-purple-700' 
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {chat.privacy || 'public'}
                </span>
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {chat.memberCount || chat.users?.length || 1}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 mb-4 line-clamp-2 leading-relaxed">
            {chat.description || 'A supportive community space for sharing and healing together.'}
          </p>

          {/* Category and Tags */}
          <div className="space-y-3 mb-4">
            {chat.category && (
              <div className="flex items-center gap-2 text-xs">
                <Heart className="w-3 h-3 text-pink-500" />
                <span className="text-gray-700 font-medium capitalize">{chat.category}</span>
              </div>
            )}
            
            {chat.tags && chat.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {chat.tags.slice(0, 3).map((tag, index) => (
                  <span 
                    key={index}
                    className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
                {chat.tags.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                    +{chat.tags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Activity Info */}
          <div className="flex items-center justify-between text-xs text-gray-500 mb-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <MessageCircle className="w-3 h-3" />
              <span>
                {chat.lastMessage 
                  ? `${chat.lastMessage.content?.slice(0, 20)}...` 
                  : 'No messages yet'
                }
              </span>
            </div>
            {chat.updatedAt && (
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{new Date(chat.updatedAt).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {/* Join Button */}
          <Button 
            onClick={() => handleJoinChat(chat)}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl shadow-sm transition-all duration-200 group/btn"
          >
            <Users className="w-4 h-4 mr-2 group-hover/btn:scale-110 transition-transform" />
            Join Support Group
          </Button>

          {/* Safety Badge */}
          <div className="flex items-center justify-center gap-1 mt-3 pt-3 border-t border-gray-100">
            <Shield className="w-3 h-3 text-green-500" />
            <span className="text-xs text-gray-400">Safe & Supportive Space</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatList;