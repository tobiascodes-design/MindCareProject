import { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { api } from '../integrations/api';
import { Send, Heart } from 'lucide-react';
import EmojiPicker from './EmojiPicker';

const PrivateEncouragement = ({ postId, postAuthorName, isOwnPost, open, onClose }) => {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const textareaRef = useRef(null);

  const insertEmoji = (emoji) => {
    const el = textareaRef.current;
    if (el) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const newVal = message.slice(0, start) + emoji + message.slice(end);
      setMessage(newVal);
      setTimeout(() => { el.selectionStart = el.selectionEnd = start + emoji.length; el.focus(); }, 0);
    } else {
      setMessage((c) => c + emoji);
    }
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await api.post(`/encouragement/${postId}`, { message: message.trim() });
      setSent(true);
      setMessage('');
      setTimeout(() => {
        setSent(false);
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Failed to send encouragement:', err);
    } finally {
      setSending(false);
    }
  };

  if (isOwnPost) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-500" />
            Send Private Encouragement
          </DialogTitle>
          <DialogDescription>
            Send a kind, anonymous message to {postAuthorName || 'this person'}
          </DialogDescription>
        </DialogHeader>

        {sent ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">💌</div>
            <p className="text-lg font-medium text-purple-700">Encouragement sent!</p>
            <p className="text-sm text-gray-500 mt-1">Your kind words have been delivered.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write something kind and supportive..."
              className="min-h-[120px]"
              maxLength={500}
            />
            <div className="flex items-center justify-between">
              <EmojiPicker onSelect={insertEmoji} />
              <span className="text-xs text-gray-400">{message.length}/500</span>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button
                onClick={handleSend}
                disabled={sending || !message.trim()}
                className="bg-pink-500 hover:bg-pink-600 text-white"
              >
                <Send className="w-4 h-4 mr-1" />
                Send Encouragement
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PrivateEncouragement;
