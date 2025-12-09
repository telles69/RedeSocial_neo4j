"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getRecommendations, followUser } from '../lib/api';

export default function Recommendations({ currentUser }) {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followingUser, setFollowingUser] = useState(null);

  useEffect(() => {
    if (currentUser) {
      loadRecommendations();
    }
  }, [currentUser?.id]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const res = await getRecommendations(currentUser.id);
      const recommendations = (res.data || []).map(r => r.dataValues || r);
      setUsers(recommendations);
    } catch (err) {
      console.error('Erro ao carregar recomendações:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId) => {
    setFollowingUser(userId);
    try {
      await followUser(userId, currentUser.id);
      // Remove da lista após seguir
      setUsers(prev => prev.filter(u => u.userId !== userId));
    } catch (err) {
      console.error('Erro ao seguir usuário:', err);
      alert(err.message || 'Erro ao seguir usuário');
    } finally {
      setFollowingUser(null);
    }
  };

  const getReasonText = (reason, commonFriends) => {
    if (reason === 'friends_of_friends' && commonFriends > 0) {
      return `${commonFriends} amigo${commonFriends > 1 ? 's' : ''} em comum`;
    } else if (reason === 'popular') {
      return 'Popular';
    } else if (reason === 'active') {
      return 'Muito ativo';
    }
    return 'Sugestão';
  };

  const getReasonIcon = (reason) => {
    if (reason === 'friends_of_friends') return '👥';
    if (reason === 'popular') return '⭐';
    if (reason === 'active') return '🔥';
    return '💡';
  };

  if (loading) {
    return (
      <div className="sticky top-20">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Quem seguir</h2>
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gray-200"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  <div className="h-2 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="sticky top-20">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Quem seguir</h2>
          <p className="text-sm text-gray-600 text-center py-4">
            Nenhuma recomendação no momento
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="sticky top-20">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Quem seguir</h2>
        <div className="space-y-4">
          {users.map(user => (
            <div key={user.userId} className="group">
              <div className="flex items-start gap-3">
                <button
                  onClick={() => router.push(`/profile/${user.username}`)}
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 text-white font-bold text-sm hover:scale-105 transition-transform"
                >
                  {user.username[0].toUpperCase()}
                </button>
                <div className="flex-1 min-w-0">
                  <button
                    onClick={() => router.push(`/profile/${user.username}`)}
                    className="font-semibold text-gray-900 text-sm truncate hover:underline block"
                  >
                    @{user.username}
                  </button>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                    <span>{getReasonIcon(user.reason)}</span>
                    <span>{getReasonText(user.reason, user.commonFriends)}</span>
                  </div>
                  {user.bio && (
                    <div className="text-xs text-gray-600 truncate mt-1">{user.bio}</div>
                  )}
                  <button
                    onClick={() => handleFollow(user.userId)}
                    disabled={followingUser === user.userId}
                    className="mt-2 text-xs font-semibold text-blue-500 hover:text-blue-600 disabled:opacity-50 transition-colors"
                  >
                    {followingUser === user.userId ? 'Seguindo...' : 'Seguir'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
