import { useState } from 'react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card, CardContent } from './ui/card';
import { toast } from 'sonner';
import { api } from '../integrations/api'; 

const NewPost = ({ onPostCreated }) => {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      toast.error('Please write something');
      return;
    }

    setIsSubmitting(true);

    try {
      await api.post('/posts', { content }); // backend endpoint

      setContent('');
      toast.success('Post shared!');
      onPostCreated();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create post');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="shadow-soft">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            placeholder="Share your thoughts anonymously..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[100px] resize-none"
            maxLength={500}
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">
              {content.length}/500
            </span>
            <Button 
              type="submit" 
              disabled={isSubmitting || !content.trim()}
              variant="gradient"
            >
              Share Post
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default NewPost;
