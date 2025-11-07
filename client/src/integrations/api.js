// integrations/api.js
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api'; // change if your backend runs elsewhere

export const api = axios.create({
  baseURL: API_BASE,
});

// Add JWT token automatically to all requests
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, error => Promise.reject(error));

// Example: fetch messages
export const fetchMessages = async () => {
  const { data } = await api.get('/messages');
  return data;
};

// Example: send a message
export const sendMessage = async (content) => {
  const { data } = await api.post('/messages', { content });
  return data;
};

// Example: fetch posts
export const fetchPosts = async () => {
  const { data } = await api.get('/posts');
  return data;
};

// Example: create a post
export const createPost = async (content) => {
  const { data } = await api.post('/posts', { content });
  return data;
};
