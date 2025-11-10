'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient, Post } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Toast from '@/components/Toast';

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const { user, loading: authLoading } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && params.id) {
      fetchPost();
    }
  }, [user, authLoading, params.id, router]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      setError('');
      const postData = await apiClient.getPost(Number(params.id));
      setPost(postData);
      setTitle(postData.title);
      setContent(postData.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch post');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      await apiClient.updatePost(Number(params.id), title, content);
      setToast({ message: 'Post updated successfully!', type: 'success' });
      setTimeout(() => {
        router.push(`/posts/${params.id}`);
      }, 1000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update post';
      setError(errorMessage);
      setToast({ message: errorMessage, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (error && !post) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="bg-black text-white p-4 rounded-lg mb-4">
            {error}
          </div>
          <button onClick={() => router.push('/posts')} className="px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-black/90 transition-colors">
            Back to Posts
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-sm mb-6 flex items-center gap-2 text-black/60">
          <button onClick={() => router.push('/posts')} className="hover:text-black">Posts</button>
          <span>/</span>
          <button onClick={() => router.push(`/posts/${params.id}`)} className="hover:text-black">View Post</button>
          <span>/</span>
          <span>Edit Post</span>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-black mb-2">Edit Post</h1>
          <p className="text-black/60 text-sm">Update your blog post</p>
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
                  onClick={() => router.push(`/posts/${params.id}`)}
                  className="px-6 py-3 border border-black rounded-lg text-black hover:bg-black/10 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-black/90 transition-colors ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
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

