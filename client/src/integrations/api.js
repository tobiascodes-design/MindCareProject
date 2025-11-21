import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
});

// Attach JWT token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ------------------------
// POSTS
// ------------------------

// Fetch posts with optional pagination
export const fetchPosts = async (page = 1, limit = 10) => {
  const res = await api.get(`/posts?page=${page}&limit=${limit}`);
  return res.data; // { success, data: posts[], pagination }
};

// Create a new post
export const createPost = async (content) => {
  const res = await api.post('/posts', { content });
  return res.data; // { success, message, data: post }
};

// Toggle like/unlike a post
export const toggleLike = async (postId) => {
  const res = await api.put(`/posts/${postId}/like`);
  return res.data; // { success, message, data: post, hasLiked: boolean }
};

// Fetch single post
export const fetchPost = async (postId) => {
  const res = await api.get(`/posts/${postId}`);
  return res.data; // { success, data: post }
};

// Update a post
export const updatePost = async (postId, content) => {
  const res = await api.put(`/posts/${postId}`, { content });
  return res.data; // { success, message, data: post }
};

// Delete a post
export const deletePost = async (postId) => {
  const res = await api.delete(`/posts/${postId}`);
  return res.data; // { success, message }
};
