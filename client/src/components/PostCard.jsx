import { useState } from 'react';
import { Card, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Heart } from 'lucide-react';
import { api } from '../integrations/api';

const PostCard = ({ post, onPostUpdated }) => {
  const [isLiked, setIsLiked] = useState(post.likes_by_me || false);
  const [likesCount, setLikesCount] = useState(post.likes || 0);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleLike = async () => {
    if (isProcessing) return;

    setIsProcessing(true);

    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikesCount(prev => newIsLiked ? prev + 1 : prev - 1);

    try {
      await api.put(`/posts/${post._id}/like`);
      if (onPostUpdated) onPostUpdated(); // refresh post list if needed
    } catch (error) {
      setIsLiked(!newIsLiked);
      setLikesCount(prev => newIsLiked ? prev - 1 : prev + 1);
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="shadow-soft hover:shadow-medium transition-all">
      <CardContent className="pt-6">
        <p className="text-foreground whitespace-pre-wrap">{post.content}</p>
      </CardContent>
      <CardFooter className="border-t border-border/50">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          disabled={isProcessing}
          className="gap-2"
        >
          <Heart className={`w-4 h-4 transition-all ${isLiked ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
          <span className={isLiked ? 'text-red-500' : 'text-muted-foreground'}>
            {likesCount}
          </span>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PostCard;
