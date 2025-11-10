'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient, Post } from '@/lib/api';
import Navbar from '@/components/Navbar';

export default function PostDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user, loading: authLoading } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch post');
    } finally {
      setLoading(false);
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

  if (error) {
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

  if (!post) {
    return null;
  }

  const isUpdated = post.updated_at !== post.created_at;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-sm mb-6 flex items-center gap-2 text-black/60">
          <button onClick={() => router.push('/posts')} className="hover:text-black">Posts</button>
          <span>/</span>
          <span className="line-clamp-1">{post.title}</span>
        </div>

        <article className="border border-black rounded-lg p-10">
          <header className="mb-8">
            <h1 className="text-4xl font-bold text-black mb-4">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-black/60">
              <div className="flex items-center gap-2">
                <span>
                  Created {new Date(post.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              {isUpdated && (
                <span className="px-2 py-1 border border-black/20 rounded text-xs">
                  Updated {new Date(post.updated_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </span>
              )}
            </div>
          </header>

          <div className="border-t border-black/20 pt-8 mb-8">
            <div className="prose max-w-none">
              <p className="whitespace-pre-wrap text-lg leading-relaxed text-black">
                {post.content}
              </p>
            </div>
          </div>

          <div className="border-t border-black/20 pt-6">
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => router.push('/posts')}
                className="px-6 py-3 border border-black rounded-lg text-black hover:bg-black/10 transition-colors font-medium"
              >
                Back to Posts
              </button>
              <button
                onClick={() => router.push(`/posts/${post.id}/edit`)}
                className="px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-black/90 transition-colors"
              >
                Edit Post
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

