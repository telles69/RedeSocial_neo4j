"use client";

import { useState } from 'react';
import { createPost } from '../lib/api';

export default function Composer({ user, onPostCreated, onClose }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await createPost({ 
        content: content.trim(), 
        userId: user.id 
      });
      
      setContent('');
      if (onPostCreated) {
        onPostCreated(res.data);
      }
      if (onClose) {
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Erro ao criar post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-bold text-gray-900">Criar Post</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold text-lg">
                {user?.username?.[0]?.toUpperCase() || '?'}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">@{user?.username}</div>
              </div>
            </div>

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="O que está acontecendo?"
              className="w-full min-h-[120px] resize-none border-0 text-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0"
              maxLength={280}
              autoFocus
            />

            <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
              <span>{content.length}/280</span>
            </div>

            {error && (
              <div className="mt-3 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-6 py-2 font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!content.trim() || loading}
              className="rounded-full bg-blue-500 px-6 py-2 font-semibold text-white hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Postando...' : 'Postar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
