// API client for the social network backend
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3333';

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    cache: 'no-store',
  });

  let data;
  const text = await res.text();
  try { 
    data = text ? JSON.parse(text) : null; 
  } catch {
    data = text;
  }

  if (!res.ok) {
    const message = (data && data.message) || `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data;
}

// User endpoints
export const createUser = async ({ username, email, password, bio = '' }) =>
  request('/users', { 
    method: 'POST', 
    body: JSON.stringify({ username, email, password, bio }) 
  });

export const listUsers = async () => request('/users');

export const getUser = async (id) => request(`/users/${id}`);

export const searchUsers = async (query, currentUserId) => {
  const url = currentUserId 
    ? `/users/search?q=${encodeURIComponent(query)}&userId=${currentUserId}`
    : `/users/search?q=${encodeURIComponent(query)}`;
  return request(url);
};

// Post endpoints
export const createPost = async ({ content, userId }) => 
  request('/posts', {
    method: 'POST',
    body: JSON.stringify({ content, userId })
  });

export const listPosts = async (currentUserId) => {
  const url = currentUserId ? `/posts?userId=${currentUserId}` : '/posts';
  return request(url);
};

export const likePost = async (postId, userId) =>
  request(`/posts/${postId}/like`, {
    method: 'POST',
    body: JSON.stringify({ userId })
  });

// Comment endpoints
export const createComment = async (postId, { text, userId }) =>
  request(`/posts/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ text, userId })
  });

export const listComments = async (postId) => 
  request(`/posts/${postId}/comments`);

// User follow endpoints
export const followUser = async (userId, followerId) =>
  request(`/users/${userId}/follow`, {
    method: 'POST',
    body: JSON.stringify({ followerId })
  });

export const unfollowUser = async (userId, followerId) =>
  request(`/users/${userId}/follow`, {
    method: 'DELETE',
    body: JSON.stringify({ followerId })
  });

export const getFollowers = async (userId) => request(`/users/${userId}/followers`);

export const getFollowing = async (userId) => request(`/users/${userId}/following`);

export const getRecommendations = async (userId) => request(`/recommendations/friends/${userId}`);

export { BASE_URL };
