'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Toast from '@/components/Toast';

export default function NewPostPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await apiClient.createPost(title, content);
      setToast({ message: 'Post created successfully!', type: 'success' });
      setTimeout(() => {
        router.push('/posts');
      }, 1000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create post';
      setError(errorMessage);
      setToast({ message: errorMessage, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-sm mb-6 flex items-center gap-2 text-black/60">
          <button onClick={() => router.push('/posts')} className="hover:text-black">Posts</button>
          <span>/</span>
          <span>Create New Post</span>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-black mb-2">Create New Post</h1>
          <p className="text-black/60 text-sm">Write and publish your new blog post</p>
        </div>

        {error && (
          <div className="bg-black text-white p-4 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <div className="border border-black rounded-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Post Title
              </label>
              <input
                type="text"
                placeholder="Enter a catchy title..."
                className="w-full px-4 py-3 border border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-black bg-white text-lg"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Content
              </label>
              <textarea
                placeholder="Write your post content here..."
                className="w-full px-4 py-3 border border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-black bg-white h-96 text-base"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
              <div className="mt-2 text-right text-xs text-black/60">
                {content.length} characters
              </div>
            </div>

            <div className="border-t border-black/20 pt-6">
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => router.push('/posts')}
                  className="px-6 py-3 border border-black rounded-lg text-black hover:bg-black/10 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-black/90 transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={loading}
                >
                  {loading ? 'Publishing...' : 'Publish Post'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

