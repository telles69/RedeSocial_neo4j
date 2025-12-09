"use client";

import { useRouter } from 'next/navigation';

export default function Sidebar({ user, onWritePost }) {
  const router = useRouter();

  return (
    <div className="sticky top-20 space-y-4">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold text-2xl">
            {user?.username?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-gray-900 text-lg truncate">
              @{user?.username}
            </div>
            <div className="text-sm text-gray-600 truncate">{user?.email}</div>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            onClick={() => router.push(`/profile/${user?.username}`)}
            className="w-full rounded-lg bg-blue-500 px-4 py-3 font-semibold text-white hover:bg-blue-600 transition-colors"
          >
            Ver Perfil
          </button>
          <button 
            onClick={onWritePost}
            className="w-full rounded-lg border-2 border-blue-500 bg-white px-4 py-3 font-semibold text-blue-500 hover:bg-blue-50 transition-colors"
          >
            ✏️ Escrever Post
          </button>
        </div>
      </div>

      {user?.bio && (
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-700">{user.bio}</p>
        </div>
      )}
    </div>
  );
}
