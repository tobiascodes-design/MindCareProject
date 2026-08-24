import { useState, useRef } from 'react';
import { Card, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Heart, Trash2, Edit, Save, X } from 'lucide-react';
import { api } from '../integrations/api';
import EmojiPicker from './EmojiPicker';

const PostCard = ({ post, onPostUpdated }) => {
  const [isLiked, setIsLiked] = useState(post.likes_by_me || false);
  const [likesCount, setLikesCount] = useState(post.likes || 0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(post.content);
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

  const handleLike = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikesCount(prev => newIsLiked ? prev + 1 : prev - 1);

    try {
      const res = await api.put(`/posts/${post._id}/like`);
      setIsLiked(res.data.data.likes_by_me);
      setLikesCount(res.data.data.likes);
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error(err);
      // Revert
      setIsLiked(isLiked);
      setLikesCount(post.likes);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async () => {
    // eslint-disable-next-line no-restricted-globals
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.delete(`/posts/${post._id}`);
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    try {
      await api.put(`/posts/${post._id}`, { content });
      setIsEditing(false);
      if (onPostUpdated) onPostUpdated();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Card className="shadow-soft hover:shadow-medium transition-all">
      <CardContent className="pt-6">
        {isEditing ? (
          <div className="space-y-1">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-2 border rounded"
            />
            <div className="flex items-center gap-2">
              <EmojiPicker onSelect={insertEmoji} />
              <span className="text-xs text-muted-foreground">{content.length}/1000</span>
            </div>
          </div>
        ) : (
          <p className="text-foreground whitespace-pre-wrap">{post.content}</p>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          {post.userId?.anonymousName || 'Anonymous'}
        </p>
      </CardContent>
      <CardFooter className="border-t border-border/50 flex justify-between">
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            disabled={isProcessing}
            className="gap-1"
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
            <span className={isLiked ? 'text-red-500' : 'text-muted-foreground'}>{likesCount}</span>
          </Button>

          {post.userId?._id === localStorage.getItem('userId') && (
            <>
              {isEditing ? (
                <>
                  <Button variant="ghost" size="sm" onClick={handleSave}><Save className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}><X className="w-4 h-4" /></Button>
                </>
              ) : (
                <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}><Edit className="w-4 h-4" /></Button>
              )}
              <Button variant="ghost" size="sm" onClick={handleDelete}><Trash2 className="w-4 h-4" /></Button>
            </>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};

export default PostCard;
