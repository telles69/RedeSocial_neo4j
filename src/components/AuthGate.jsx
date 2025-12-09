"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createUser, listUsers } from "../lib/api";
import { useCurrentUser } from "../lib/session";

export default function AuthGate({ children }) {
  const router = useRouter();
  const { user, setUser, logout } = useCurrentUser();

  if (!user) {
    return <AuthScreen onSignedIn={setUser} />;
  }

  const childrenWithUser = typeof children === 'function' ? children(user) : children;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <button 
            onClick={() => router.push('/')}
            className="text-xl font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            🐦 Rede Social
          </button>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/users')}
              className="rounded-full border border-gray-300 bg-white px-4 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-50 transition-colors"
            >
              🔍 Buscar
            </button>
            <span className="text-sm text-gray-800">
              Olá, <span className="font-semibold text-black">@{user.username}</span>
            </span>
            <button 
              className="rounded-full border border-gray-300 bg-white px-4 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-50 transition-colors" 
              onClick={logout}
            >
              Sair
            </button>
          </div>
        </div>
      </header>
      {childrenWithUser}
    </div>
  );
}

function AuthScreen({ onSignedIn }) {
  const [mode, setMode] = useState('welcome'); // 'welcome', 'login', 'signup'
  const [form, setForm] = useState({ username: '', email: '', password: '', bio: '' });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await createUser(form);
      onSignedIn(res.data);
    } catch (err) {
      setError(err.message || 'Falha ao criar usuário');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await listUsers();
      const userList = (res.data || []).map(user => user.dataValues || user);
      const foundUser = userList.find(u => 
        u.email === loginForm.email && u.password === loginForm.password
      );
      
      if (foundUser) {
        console.log('Usuário encontrado no login:', foundUser);
        onSignedIn(foundUser);
      } else {
        setError('Email ou senha incorretos');
      }
    } catch (err) {
      setError(err.message || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  // Tela de boas-vindas
  if (mode === 'welcome') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="w-full max-w-md space-y-8 rounded-2xl border border-gray-200 bg-white p-10 shadow-xl">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-500">
              <span className="text-4xl">🐦</span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Rede Social</h1>
            <p className="mt-3 text-gray-600">
              Conecte-se com amigos e compartilhe suas ideias
            </p>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={() => setMode('login')}
              className="w-full rounded-full bg-blue-500 px-6 py-3 text-base font-semibold text-white hover:bg-blue-600 transition-colors shadow-md"
            >
              Fazer Login
            </button>

            <button
              onClick={() => setMode('signup')}
              className="w-full rounded-full border-2 border-blue-500 bg-white px-6 py-3 text-base font-semibold text-blue-500 hover:bg-blue-50 transition-colors"
            >
              Criar Nova Conta
            </button>
          </div>

          <p className="text-center text-xs text-gray-500">
            Projeto de demonstração • Neo4j + Next.js
          </p>
        </div>
      </div>
    );
  }

  // Tela de login
  if (mode === 'login') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-gray-200 bg-white p-8 shadow-xl">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">Fazer Login</h2>
            <p className="mt-2 text-sm text-gray-600">Entre com suas credenciais</p>
          </div>
          
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              {error}
            </div>
          )}
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 mb-1">
                Senha
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-blue-500 px-6 py-3 font-semibold text-white hover:bg-blue-600 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <button
            onClick={() => setMode('welcome')}
            className="w-full text-sm text-gray-600 hover:text-gray-800 font-medium"
          >
            ← Voltar
          </button>
        </div>
      </div>
    );
  }

  // Tela de cadastro
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
      <form onSubmit={handleSignup} className="w-full max-w-md space-y-6 rounded-2xl border border-gray-200 bg-white p-8 shadow-xl">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-blue-500">
            <span className="text-3xl">🐦</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Criar Conta</h2>
          <p className="mt-2 text-sm text-gray-600">Preencha os dados para começar</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome de usuário *
            </label>
            <input 
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" 
              placeholder="seu nome" 
              value={form.username} 
              onChange={(e)=>setForm(f=>({...f, username:e.target.value}))} 
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email *
            </label>
            <input 
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" 
              type="email" 
              placeholder="seu@email.com" 
              value={form.email} 
              onChange={(e)=>setForm(f=>({...f, email:e.target.value}))} 
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Senha *
            </label>
            <input 
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all" 
              type="password" 
              placeholder="••••••••" 
              value={form.password} 
              onChange={(e)=>setForm(f=>({...f, password:e.target.value}))} 
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bio (opcional)
            </label>
            <textarea 
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all resize-none" 
              placeholder="Conte um pouco sobre você..." 
              rows="3"
              value={form.bio} 
              onChange={(e)=>setForm(f=>({...f, bio:e.target.value}))} 
            />
          </div>
        </div>
        
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        
        <button 
          disabled={loading} 
          className="w-full rounded-full bg-blue-500 px-6 py-3 font-semibold text-white hover:bg-blue-600 disabled:opacity-50 transition-colors shadow-md"
        >
          {loading ? 'Criando conta...' : 'Criar Conta'}
        </button>

        <button
          type="button"
          onClick={() => setMode('welcome')}
          className="w-full text-sm text-gray-600 hover:text-gray-800 font-medium"
        >
          ← Voltar
        </button>
        
        <p className="text-center text-xs text-gray-500">
          Ao criar uma conta, você concorda com nossos Termos de Uso
        </p>
      </form>
    </div>
  );
}
