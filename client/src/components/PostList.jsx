import { useEffect, useState } from 'react';
import PostCard from './PostCard';
import { api } from '../integrations/api';

const PostsList = () => {
  const [posts, setPosts] = useState([]);

  const loadPosts = async () => {
    try {
      const { data } = await api.get('/posts');
      setPosts(data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  return (
    <div className="space-y-4">
      {posts.map(post => (
        <PostCard key={post._id} post={post} onPostUpdated={loadPosts} />
      ))}
    </div>
  );
};

export default PostsList;
