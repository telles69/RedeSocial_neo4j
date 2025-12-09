"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { listPosts, listUsers, getUser, followUser, unfollowUser } from '../../../lib/api';
import { useCurrentUser } from '../../../lib/session';
import AuthGate from '../../../components/AuthGate';

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user: currentUser } = useCurrentUser();
  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, [params.username]);

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, postsRes] = await Promise.all([
        listUsers(),
        listPosts()
      ]);

      const usersList = (usersRes.data || []).map(u => u.dataValues || u);
      const user = usersList.find(u => u.username === params.username);

      if (!user) {
        setError('Usuário não encontrado');
        setLoading(false);
        return;
      }

      // Busca informações detalhadas do perfil (com seguidores/seguindo)
      try {
        const profileRes = await getUser(user.id);
        const profileData = profileRes.data?.dataValues || profileRes.data;
        setProfileUser({ ...user, ...profileData });
        
        // Verifica se já está seguindo
        if (currentUser && currentUser.id !== user.id && profileData.followers) {
          // Tenta carregar a lista de seguidores para verificar
          // Por enquanto, usamos a informação do post se disponível
          setIsFollowing(profileData.isFollowing || false);
        }
      } catch (err) {
        // Se falhar, usa apenas os dados básicos
        console.error('Erro ao buscar detalhes do perfil:', err);
        setProfileUser({ ...user, followers: 0, following: 0 });
        setIsFollowing(false);
      }

      // Filtra posts do usuário
      const allPosts = (postsRes.data || []).map(p => p.dataValues || p);
      const userPosts = allPosts.filter(post => 
        post.author?.username === params.username || post.userId === user.id
      );

      // Ordena por data
      userPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setPosts(userPosts);
    } catch (err) {
      setError(err.message || 'Erro ao carregar perfil');
      console.error('Erro ao carregar perfil:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!currentUser || !profileUser) return;
    
    setFollowLoading(true);
    try {
      if (isFollowing) {
        await unfollowUser(profileUser.id, currentUser.id);
        setProfileUser(prev => ({
          ...prev,
          followers: (prev.followers || 0) - 1
        }));
        setIsFollowing(false);
      } else {
        await followUser(profileUser.id, currentUser.id);
        setProfileUser(prev => ({
          ...prev,
          followers: (prev.followers || 0) + 1
        }));
        setIsFollowing(true);
      }
    } catch (err) {
      console.error('Erro ao seguir/deixar de seguir:', err);
      alert(err.message || 'Erro ao processar ação');
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <AuthGate>
        {() => (
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando perfil...</p>
            </div>
          </div>
        )}
      </AuthGate>
    );
  }

  if (error || !profileUser) {
    return (
      <AuthGate>
        {() => (
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">😕</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{error || 'Usuário não encontrado'}</h2>
              <button
                onClick={() => router.push('/')}
                className="mt-4 rounded-full bg-blue-500 px-6 py-2 font-semibold text-white hover:bg-blue-600"
              >
                Voltar ao Feed
              </button>
            </div>
          </div>
        )}
      </AuthGate>
    );
  }

  return (
    <AuthGate>
      {() => (
        <div className="min-h-screen bg-gray-50">
          {/* Header do Perfil */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-48"></div>
          
          <div className="mx-auto max-w-4xl px-4">
            <div className="relative">
              {/* Avatar */}
              <div className="absolute -top-20 left-4">
                <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold text-5xl shadow-lg">
                  {profileUser.username[0].toUpperCase()}
                </div>
              </div>

              {/* Botões */}
              <div className="pt-4 text-right flex gap-3 justify-end">
                <button
                  onClick={() => router.push('/')}
                  className="rounded-full border-2 border-gray-300 bg-white px-6 py-2 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  ← Voltar ao Feed
                </button>
                
                {currentUser && currentUser.id !== profileUser.id && (
                  <button
                    onClick={handleFollowToggle}
                    disabled={followLoading}
                    className={`rounded-full px-6 py-2 font-semibold transition-colors disabled:opacity-50 ${
                      isFollowing
                        ? 'border-2 border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    {followLoading
                      ? '...'
                      : isFollowing
                      ? 'Seguindo'
                      : 'Seguir'}
                  </button>
                )}
              </div>
            </div>

            {/* Informações do Perfil */}
            <div className="mt-4 mb-8 ml-4">
              <h1 className="text-3xl font-bold text-gray-900">@{profileUser.username}</h1>
              <p className="text-gray-600 mt-1">{profileUser.email}</p>
              {profileUser.bio && (
                <p className="mt-4 text-gray-800">{profileUser.bio}</p>
              )}
              
              <div className="flex gap-6 mt-4 text-sm">
                <div>
                  <span className="font-bold text-gray-900">{posts.length}</span>
                  <span className="text-gray-600 ml-1">Posts</span>
                </div>
                <button
                  onClick={() => router.push(`/profile/${params.username}/followers`)}
                  className="hover:underline"
                >
                  <span className="font-bold text-gray-900">{profileUser.followers || 0}</span>
                  <span className="text-gray-600 ml-1">Seguidores</span>
                </button>
                <button
                  onClick={() => router.push(`/profile/${params.username}/following`)}
                  className="hover:underline"
                >
                  <span className="font-bold text-gray-900">{profileUser.following || 0}</span>
                  <span className="text-gray-600 ml-1">Seguindo</span>
                </button>
              </div>
            </div>

            {/* Posts do Usuário */}
            <div className="border-t border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 py-4 px-4">Posts</h2>
              
              {posts.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📝</div>
                  <p className="text-gray-600">Nenhum post ainda</p>
                </div>
              ) : (
                <div className="space-y-4 pb-8">
                  {posts.map(post => (
                    <article key={post.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold">
                          {profileUser.username[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-gray-900">@{profileUser.username}</span>
                            <span className="text-gray-400">•</span>
                            <span className="text-sm text-gray-500">
                              {new Date(post.createdAt).toLocaleDateString('pt-BR', { 
                                day: 'numeric', 
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <p className="text-gray-800 mb-4 whitespace-pre-wrap">{post.content}</p>
                          
                          <div className="flex items-center gap-6 text-gray-500 text-sm">
                            <div className="flex items-center gap-2">
                              <span>❤️</span>
                              <span>{post.likes || 0}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span>💬</span>
                              <span>{post.comments || 0}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AuthGate>
  );
}
