"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { listPosts, likePost, createComment, listComments, followUser, unfollowUser } from '../lib/api';

export default function Feed({ newPost, currentUser }) {
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [likingPosts, setLikingPosts] = useState(new Set());
  const [commentingPost, setCommentingPost] = useState(null);
  const [comments, setComments] = useState({});
  const [commentText, setCommentText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [followingUsers, setFollowingUsers] = useState(new Set());

  const loadPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const postsRes = await listPosts(currentUser?.id);
      
      const postsList = (postsRes.data || []).map(p => {
        const post = p.dataValues || p;
        // Se o post já vem com author da API, usa ele
        // Senão, cria um objeto author básico
        if (!post.author && post.userId) {
          return {
            ...post,
            author: { 
              id: post.userId,
              username: post.username || 'unknown', 
              email: post.email || 'unknown@example.com' 
            }
          };
        }
        return post;
      });
      
      // Ordena por data (mais recente primeiro)
      postsList.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
      
      setPosts(postsList);
    } catch (err) {
      setError(err.message || 'Erro ao carregar posts');
      console.error('Erro ao carregar posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadPosts();
    }
  }, [currentUser?.id]);
  
  useEffect(() => {
    if (newPost) {
      loadPosts();
    }
  }, [newPost]);

  const handleLike = async (postId) => {
    if (!currentUser || likingPosts.has(postId)) return;
    
    setLikingPosts(prev => new Set(prev).add(postId));
    
    // Encontra o post atual para saber se já está curtido
    const currentPost = posts.find(p => p.id === postId);
    const wasLiked = currentPost?.likedByUser;
    
    try {
      const response = await likePost(postId, currentUser.id);
      
      // Atualiza contagem de likes localmente baseado na resposta
      setPosts(prevPosts => 
        prevPosts.map(post => 
          post.id === postId 
            ? { 
                ...post, 
                likes: wasLiked ? post.likes - 1 : post.likes + 1,
                likedByUser: !wasLiked
              }
            : post
        )
      );
    } catch (err) {
      console.error('Erro ao curtir/descurtir post:', err);
      setError(err.message || 'Erro ao processar like');
    } finally {
      setLikingPosts(prev => {
        const newSet = new Set(prev);
        newSet.delete(postId);
        return newSet;
      });
    }
  };

  const handleOpenComments = async (postId) => {
    setCommentingPost(postId);
    setCommentText('');
    
    if (!comments[postId]) {
      setLoadingComments(true);
      try {
        const res = await listComments(postId);
        setComments(prev => ({
          ...prev,
          [postId]: res.data || []
        }));
      } catch (err) {
        console.error('Erro ao carregar comentários:', err);
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !currentUser || !commentingPost) return;

    setSubmittingComment(true);
    try {
      const res = await createComment(commentingPost, {
        text: commentText.trim(),
        userId: currentUser.id
      });

      const newComment = {
        ...res.data,
        author: currentUser.username
      };

      setComments(prev => ({
        ...prev,
        [commentingPost]: [...(prev[commentingPost] || []), newComment]
      }));

      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.id === commentingPost
            ? { ...post, comments: post.comments + 1 }
            : post
        )
      );

      setCommentText('');
    } catch (err) {
      console.error('Erro ao criar comentário:', err);
      alert(err.message || 'Erro ao criar comentário');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleFollow = async (userId, isFollowing) => {
    if (!currentUser || followingUsers.has(userId)) return;

    setFollowingUsers(prev => new Set(prev).add(userId));

    try {
      if (isFollowing) {
        await unfollowUser(userId, currentUser.id);
      } else {
        await followUser(userId, currentUser.id);
      }

      // Atualiza estado local
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.author.id === userId
            ? { ...post, isFollowing: !isFollowing }
            : post
        )
      );
    } catch (err) {
      console.error('Erro ao seguir/deixar de seguir:', err);
      alert(err.message || 'Erro ao processar ação');
    } finally {
      setFollowingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm animate-pulse">
            <div className="flex items-start gap-3">
              <div className="h-12 w-12 rounded-full bg-gray-200"></div>
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 shadow-sm">
        <p className="text-red-700">{error}</p>
        <button 
          onClick={loadPosts}
          className="mt-3 text-sm font-semibold text-red-600 hover:text-red-700"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!loading && posts.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 shadow-sm text-center">
        <div className="text-6xl mb-4">📝</div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Nenhum post ainda</h3>
        <p className="text-gray-600">Seja o primeiro a postar algo!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map(post => (
        <article key={post.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold">
              {post.author.username[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <button 
                  onClick={() => router.push(`/profile/${post.author.username}`)}
                  className="font-bold text-gray-900 hover:underline cursor-pointer"
                >
                  @{post.author.username}
                </button>
                <span className="text-gray-400">•</span>
                <span className="text-sm text-gray-500">
                  {new Date(post.createdAt).toLocaleDateString('pt-BR', { 
                    day: 'numeric', 
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
                {currentUser && post.author.id !== currentUser.id && (
                  <>
                    <span className="text-gray-400">•</span>
                    <button
                      onClick={() => handleFollow(post.author.id, post.isFollowing)}
                      disabled={followingUsers.has(post.author.id)}
                      className={`text-sm font-semibold transition-colors disabled:opacity-50 ${
                        post.isFollowing
                          ? 'text-gray-600 hover:text-red-500'
                          : 'text-blue-500 hover:text-blue-600'
                      }`}
                    >
                      {post.isFollowing ? 'Seguindo' : 'Seguir'}
                    </button>
                  </>
                )}
              </div>
              <p className="text-gray-800 mb-4 whitespace-pre-wrap">{post.content}</p>
              
              <div className="flex items-center gap-6 text-gray-500">
                <button 
                  onClick={() => handleLike(post.id)}
                  disabled={likingPosts.has(post.id)}
                  className={`flex items-center gap-2 transition-colors ${
                    post.likedByUser 
                      ? 'text-red-500' 
                      : 'hover:text-red-500'
                  } disabled:opacity-50`}
                  title={post.likedByUser ? 'Descurtir' : 'Curtir'}
                >
                  <span>{post.likedByUser ? '❤️' : '🤍'}</span>
                  <span className="text-sm font-medium">{post.likes}</span>
                </button>
                <button 
                  onClick={() => handleOpenComments(post.id)}
                  className="flex items-center gap-2 hover:text-blue-500 transition-colors"
                >
                  <span>💬</span>
                  <span className="text-sm">{post.comments}</span>
                </button>
              </div>
            </div>
          </div>
        </article>
      ))}

      {/* Modal de Comentários */}
      {commentingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl max-h-[80vh] rounded-2xl border border-gray-200 bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <h2 className="text-xl font-bold text-gray-900">Comentários</h2>
              <button
                onClick={() => setCommentingPost(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {loadingComments ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse flex gap-3">
                      <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : comments[commentingPost]?.length > 0 ? (
                <div className="space-y-4">
                  {comments[commentingPost].map(comment => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-teal-500 text-white font-bold text-sm">
                        {comment.author?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-gray-900 text-sm">@{comment.author}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString('pt-BR', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="text-gray-800 text-sm">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>Seja o primeiro a comentar!</p>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 p-4">
              <form onSubmit={handleSubmitComment} className="flex gap-3">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold text-sm">
                  {currentUser?.username?.[0]?.toUpperCase() || '?'}
                </div>
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Escreva um comentário..."
                  className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm text-black focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  disabled={submittingComment}
                />
                <button
                  type="submit"
                  disabled={!commentText.trim() || submittingComment}
                  className="rounded-full bg-blue-500 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {submittingComment ? 'Enviando...' : 'Enviar'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
