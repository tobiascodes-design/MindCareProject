import { useState, useEffect } from 'react';
import { Card, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { Heart } from 'lucide-react';
import { supabase } from '../integrations/supabase/client';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

const PostCard = ({ post }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const checkIfLiked = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('likes')
        .select('id')
        .eq('post_id', post.id)
        .eq('user_id', user.id)
        .maybeSingle();

      setIsLiked(!!data);
    };

    checkIfLiked();
  }, [post.id]);

  const handleLike = async () => {
    if (isProcessing) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('You must be logged in to like posts');
      return;
    }

    setIsProcessing(true);

    // Optimistic update
    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikesCount(prev => newIsLiked ? prev + 1 : prev - 1);

    try {
      if (newIsLiked) {
        const { error } = await supabase
          .from('likes')
          .insert({
            user_id: user.id,
            post_id: post.id
          });

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', user.id);

        if (error) throw error;
      }
    } catch (error) {
      // Revert optimistic update on error
      setIsLiked(!newIsLiked);
      setLikesCount(prev => newIsLiked ? prev - 1 : prev + 1);
      toast.error('Failed to update like');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="shadow-soft hover:shadow-medium transition-all">
      <CardContent className="pt-6">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-semibold text-sm">
            {post.profiles.anonymous_name.slice(0, 2)}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm">{post.profiles.anonymous_name}</p>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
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
          <Heart 
            className={`w-4 h-4 transition-all ${
              isLiked ? 'fill-red-500 text-red-500' : 'text-muted-foreground'
            }`}
          />
          <span className={isLiked ? 'text-red-500' : 'text-muted-foreground'}>
            {likesCount}
          </span>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PostCard;
