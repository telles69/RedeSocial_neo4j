"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { listUsers, getFollowers, getFollowing } from '../../../../lib/api';
import AuthGate from '../../../../components/AuthGate';

export default function FollowListPage() {
  const params = useParams();
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const type = params.type; // 'followers' ou 'following'
  const title = type === 'followers' ? 'Seguidores' : 'Seguindo';

  useEffect(() => {
    loadData();
  }, [params.username, params.type]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      // Busca o usuário pelo username
      const usersRes = await listUsers();
      const usersList = (usersRes.data || []).map(u => u.dataValues || u);
      const user = usersList.find(u => u.username === params.username);

      if (!user) {
        setError('Usuário não encontrado');
        setLoading(false);
        return;
      }

      setProfileUser(user);

      // Busca seguidores ou seguindo
      const response = type === 'followers' 
        ? await getFollowers(user.id)
        : await getFollowing(user.id);

      const userList = (response.data || []).map(u => u.dataValues || u);
      setUsers(userList);
    } catch (err) {
      setError(err.message || 'Erro ao carregar dados');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AuthGate>
        {() => (
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando...</p>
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
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{error || 'Erro ao carregar'}</h2>
              <button
                onClick={() => router.push(`/profile/${params.username}`)}
                className="mt-4 rounded-full bg-blue-500 px-6 py-2 font-semibold text-white hover:bg-blue-600"
              >
                Voltar ao Perfil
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
          <div className="mx-auto max-w-2xl px-4 py-8">
            {/* Header */}
            <div className="mb-6">
              <button
                onClick={() => router.push(`/profile/${params.username}`)}
                className="text-blue-500 hover:text-blue-600 font-medium mb-4"
              >
                ← Voltar ao Perfil
              </button>
              <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
              <p className="text-gray-600 mt-1">@{profileUser.username}</p>
            </div>

            {/* Lista de Usuários */}
            {users.length === 0 ? (
              <div className="text-center py-12 rounded-xl border border-gray-200 bg-white">
                <div className="text-6xl mb-4">👥</div>
                <p className="text-gray-600">
                  {type === 'followers' 
                    ? 'Nenhum seguidor ainda' 
                    : 'Não está seguindo ninguém ainda'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {users.map(user => (
                  <div 
                    key={user.id} 
                    className="rounded-xl border border-gray-200 bg-white p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold text-xl">
                        {user.username[0].toUpperCase()}
                      </div>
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
                      </div>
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
