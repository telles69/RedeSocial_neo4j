"use client";

import { useState } from "react";
import AuthGate from "../components/AuthGate.jsx";
import Sidebar from "../components/Sidebar.jsx";
import Feed from "../components/Feed.jsx";
import Recommendations from "../components/Recommendations.jsx";
import Composer from "../components/Composer.jsx";

export default function Home() {
  const [showComposer, setShowComposer] = useState(false);
  const [newPost, setNewPost] = useState(null);

  const handlePostCreated = (post) => {
    setNewPost(post);
    setShowComposer(false);
  };

  return (
    <AuthGate>
      {(user) => (
        <>
          <main className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-7xl px-4 py-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Sidebar esquerda */}
                <aside className="hidden lg:block lg:col-span-3">
                  <Sidebar user={user} onWritePost={() => setShowComposer(true)} />
                </aside>

                {/* Feed central */}
                <section className="lg:col-span-6">
                  <Feed newPost={newPost} currentUser={user} />
                </section>

                {/* Recomendações direita */}
                <aside className="hidden lg:block lg:col-span-3">
                  <Recommendations currentUser={user} />
                </aside>
              </div>
            </div>
          </main>

          {showComposer && (
            <Composer 
              user={user} 
              onPostCreated={handlePostCreated}
              onClose={() => setShowComposer(false)}
            />
          )}
        </>
      )}
    </AuthGate>
  );
}
