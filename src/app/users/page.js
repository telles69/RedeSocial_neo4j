"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { searchUsers, followUser, unfollowUser } from '../../lib/api';
import { useCurrentUser } from '../../lib/session';
import AuthGate from '../../components/AuthGate';

export default function SearchPage() {
  const router = useRouter();
  const { user: currentUser } = useCurrentUser();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [followingUser, setFollowingUser] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setSearched(true);
    try {
      const res = await searchUsers(query.trim(), currentUser?.id);
      const users = (res.data || []).map(u => u.dataValues || u);
      setResults(users);
    } catch (err) {
      console.error('Erro na busca:', err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId, isFollowing) => {
    if (!currentUser) return;
    
    setFollowingUser(userId);
    try {
      if (isFollowing) {
        await unfollowUser(userId, currentUser.id);
      } else {
        await followUser(userId, currentUser.id);
      }

      // Atualiza resultado local
      setResults(prev =>
        prev.map(user =>
          user.id === userId
            ? { ...user, isFollowing: !isFollowing, followers: isFollowing ? user.followers - 1 : user.followers + 1 }
            : user
        )
      );
    } catch (err) {
      console.error('Erro ao seguir/deixar de seguir:', err);
      alert(err.message || 'Erro ao processar ação');
    } finally {
      setFollowingUser(null);
    }
  };

  return (
    <AuthGate>
      {() => (
        <div className="min-h-screen bg-gray-50">
          <div className="mx-auto max-w-2xl px-4 py-8">
            {/* Header com busca */}
            <div className="mb-8">
              <button
                onClick={() => router.push('/')}
                className="text-blue-500 hover:text-blue-600 font-medium mb-4"
              >
                ← Voltar ao Feed
              </button>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-6">Buscar Usuários</h1>
              
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar por nome de usuário ou email..."
                  className="w-full rounded-full border border-gray-300 bg-white px-6 py-3 pr-24 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!query.trim() || loading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-blue-500 px-6 py-2 font-semibold text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? 'Buscando...' : 'Buscar'}
                </button>
              </form>
            </div>

            {/* Resultados */}
            {loading && (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="rounded-xl border border-gray-200 bg-white p-4 animate-pulse">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-full bg-gray-200"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && searched && results.length === 0 && (
              <div className="text-center py-12 rounded-xl border border-gray-200 bg-white">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Nenhum resultado encontrado</h3>
                <p className="text-gray-600">Tente buscar por outro nome ou email</p>
              </div>
            )}

            {!loading && !searched && (
              <div className="text-center py-12 rounded-xl border border-gray-200 bg-white">
                <div className="text-6xl mb-4">👋</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Encontre pessoas</h3>
                <p className="text-gray-600">Digite um nome de usuário ou email para começar</p>
              </div>
            )}

            {!loading && results.length > 0 && (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 mb-4">
                  {results.length} resultado{results.length !== 1 ? 's' : ''} encontrado{results.length !== 1 ? 's' : ''}
                </p>
                
                {results.map(user => (
                  <div 
                    key={user.id} 
                    className="rounded-xl border border-gray-200 bg-white p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => router.push(`/profile/${user.username}`)}
                        className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold text-xl hover:scale-105 transition-transform"
                      >
                        {user.username[0].toUpperCase()}
                      </button>
                      
                      <div className="flex-1 min-w-0">
                        <button
                          onClick={() => router.push(`/profile/${user.username}`)}
                          className="font-bold text-gray-900 hover:underline text-lg"
                        >
                          @{user.username}
                        </button>
                        <p className="text-sm text-gray-600 truncate">{user.email}</p>
                        {user.bio && (
                          <p className="text-sm text-gray-700 mt-1 line-clamp-2">{user.bio}</p>
                        )}
                        
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span>{user.followers} seguidores</span>
                          <span>•</span>
                          <span>{user.posts} posts</span>
                        </div>
                      </div>
                      
                      {currentUser && user.id !== currentUser.id && (
                        <button
                          onClick={() => handleFollow(user.id, user.isFollowing)}
                          disabled={followingUser === user.id}
                          className={`rounded-full px-6 py-2 font-semibold transition-colors disabled:opacity-50 ${
                            user.isFollowing
                              ? 'border-2 border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                              : 'bg-blue-500 text-white hover:bg-blue-600'
                          }`}
                        >
                          {followingUser === user.id
                            ? '...'
                            : user.isFollowing
                            ? 'Seguindo'
                            : 'Seguir'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AuthGate>
  );
}
