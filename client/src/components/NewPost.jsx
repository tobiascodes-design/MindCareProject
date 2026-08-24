import { useState, useRef } from 'react';
import { Card, CardContent } from './ui/card';
import { Textarea } from './ui/textarea';
import { Send } from 'lucide-react';
import EmojiPicker from './EmojiPicker';

const NewPost = ({ onPostCreated }) => {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const textareaRef = useRef(null);

  const insertEmoji = (emoji) => {
    const el = textareaRef.current;
    if (el) {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const newVal = content.slice(0, start) + emoji + content.slice(end);
      setContent(newVal);
      setTimeout(() => { el.selectionStart = el.selectionEnd = start + emoji.length; el.focus(); }, 0);
    } else {
      setContent((c) => c + emoji);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onPostCreated(content);
      setContent('');
    } catch (err) {
      console.error('Error creating post:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <Card className="shadow-soft">
      <CardContent className="pt-6">
        <div className="space-y-2">
          <Textarea
            ref={textareaRef}
            placeholder="Share your thoughts anonymously..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            className="min-h-[80px] resize-none"
            maxLength={500}
          />
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <EmojiPicker onSelect={insertEmoji} />
              <span className="text-xs text-muted-foreground">{content.length}/500</span>
            </div>
            {content.trim() && (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 active:scale-95 transition-all"
              >
                <Send className="w-4 h-4" />
                Post
              </button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default NewPost;
