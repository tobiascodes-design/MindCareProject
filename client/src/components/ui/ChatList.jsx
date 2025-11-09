// src/components/ui/chat-list.jsx
import { Button } from './button';
import { useNavigate } from 'react-router-dom';

export const ChatList = ({ chats = [], loading = false }) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex items-center justify-between p-4 border rounded-lg animate-pulse">
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-32"></div>
              <div className="h-3 bg-gray-200 rounded w-24"></div>
            </div>
            <div className="h-9 bg-gray-200 rounded w-20"></div>
          </div>
        ))}
      </div>
    );
  }

  if (chats.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No chats available</p>
        <p className="text-sm text-muted-foreground mt-2">Create a new chat to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {chats.map(chat => (
        <div 
          key={chat._id} 
          className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
        >
          <div className="flex-1">
            <h3 className="font-semibold text-lg">{chat.name || `Chat ${chat._id}`}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {chat.lastMessage ? (
                <>
                  Last message: {chat.lastMessage.content}
                </>
              ) : (
                'No messages yet'
              )}
            </p>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span>{chat.participants?.length || 0} participants</span>
              {chat.updatedAt && (
                <span>Updated: {new Date(chat.updatedAt).toLocaleDateString()}</span>
              )}
            </div>
          </div>
          <Button 
            onClick={() => navigate(`/chat/${chat._id}`)}
            size="sm"
          >
            Join Chat
          </Button>
        </div>
      ))}
    </div>
  );
};