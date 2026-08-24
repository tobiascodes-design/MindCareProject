import { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { api } from '../integrations/api';
import { MessageCircle, Send, Trash2 } from 'lucide-react';
import EmojiPicker from './EmojiPicker';

const CommentSection = ({ postId, currentUserId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const textareaRef = useRef(null);

  const insertEmoji = (emoji) => {
    const el = textareaRef.current;
    if (el) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const newVal = newComment.slice(0, start) + emoji + newComment.slice(end);
      setNewComment(newVal);
      setTimeout(() => { el.selectionStart = el.selectionEnd = start + emoji.length; el.focus(); }, 0);
    } else {
      setNewComment((c) => c + emoji);
    }
  };

  useEffect(() => {
    if (showComments) fetchComments();
  }, [showComments, postId]);

  const fetchComments = async () => {
    try {
      const res = await api.get(`/comments/${postId}`);
      setComments(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    setLoading(true);
    try {
      const res = await api.post(`/comments/${postId}`, { content: newComment.trim() });
      setComments(prev => [res.data.data, ...prev]);
      setNewComment('');
    } catch (err) {
      console.error('Failed to add comment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments(prev => prev.filter(c => c._id !== commentId));
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  return (
    <div className="mt-3">
      <button
        onClick={() => setShowComments(!showComments)}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-purple-600 transition-colors"
      >
        <MessageCircle className="w-4 h-4" />
        <span>{comments.length} {comments.length === 1 ? 'response' : 'responses'}</span>
      </button>

      {showComments && (
        <div className="mt-3 space-y-3">
          <div className="flex gap-2">
            <Textarea
              ref={textareaRef}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a supportive response..."
              className="min-h-[60px] text-sm flex-1"
              maxLength={500}
            />
            <div className="flex flex-col gap-1 items-center">
              <EmojiPicker onSelect={insertEmoji} />
              <Button
                size="sm"
                onClick={handleAddComment}
                disabled={loading || !newComment.trim()}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {comments.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-2">No responses yet. Be the first to support!</p>
            ) : (
              comments.map(comment => (
                <div key={comment._id} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-medium text-purple-600">
                        {comment.author?.anonymousName || 'Anonymous'}
                      </span>
                      <p className="text-sm text-gray-700 mt-1">{comment.content}</p>
                    </div>
                    {comment.author?._id === currentUserId && (
                      <button
                        onClick={() => handleDeleteComment(comment._id)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CommentSection;
