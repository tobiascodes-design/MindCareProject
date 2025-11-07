/*
import { useState, useEffect } from 'react';
import { createPost, fetchPosts, toggleLike } from '../integrations/client';

const PostsList = () => {
  const [posts, setPosts] = useState([]);

  const loadPosts = async () => {
    try {
      const data = await fetchPosts();
      setPosts(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePost = async (content) => {
    try {
      await createPost(content);
      loadPosts(); // refresh posts
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (postId) => {
    try {
      await toggleLike(postId);
      loadPosts(); // refresh posts
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  return (
    <div>
      {posts.map(post => (
        <div key={post._id}>
          <p>{post.content}</p>
          <button onClick={() => handleLike(post._id)}>Like ({post.likes})</button>
        </div>
      ))}
    </div>
  );
};

export default PostsList;
*/