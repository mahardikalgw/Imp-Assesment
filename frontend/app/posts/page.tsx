'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient, Post, PaginatedResponse } from '@/lib/api';
import Navbar from '@/components/Navbar';
import DeleteModal from '@/components/DeleteModal';
import Toast from '@/components/Toast';

export default function PostsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [perPage] = useState(15);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      fetchPosts();
    }
  }, [user, authLoading, currentPage]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError('');
      const response: PaginatedResponse<Post> = await apiClient.getPosts(currentPage, perPage);
      setPosts(response.data);
      setTotalPages(response.last_page);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch posts');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id: number) => {
    setPostToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!postToDelete) return;

    try {
      setDeleting(true);
      await apiClient.deletePost(postToDelete);
      setDeleteModalOpen(false);
      setPostToDelete(null);
      setToast({ message: 'Post deleted successfully', type: 'success' });
      fetchPosts();
    } catch (err: any) {
      setToast({ message: err.message || 'Failed to delete post', type: 'error' });
    } finally {
      setDeleting(false);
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
      
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
          <div>
            <h1 className="text-4xl font-bold text-black mb-2">My Posts</h1>
            <p className="text-black/60 text-sm">Manage your blog posts</p>
          </div>
          <button
            onClick={() => router.push('/posts/new')}
            className="px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-black/90 transition-colors flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Create New Post
          </button>
        </div>

        {error && (
          <div className="bg-black text-white p-4 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-black/20 rounded-lg p-6">
                <div className="h-6 bg-black/10 rounded mb-4 w-3/4"></div>
                <div className="h-4 bg-black/10 rounded mb-2 w-full"></div>
                <div className="h-4 bg-black/10 rounded w-5/6"></div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="border border-black rounded-lg p-16 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mx-auto mb-4 text-black/20">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
            </svg>
            <h3 className="text-2xl font-bold text-black mb-2">No posts yet</h3>
            <p className="text-black/60 mb-6">Create your first post to get started!</p>
            <button
              onClick={() => router.push('/posts/new')}
              className="px-6 py-3 bg-black text-white rounded-lg font-medium hover:bg-black/90 transition-colors inline-flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Create Post
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-10">
              {posts.map((post) => (
                <div key={post.id} className="border border-black/20 rounded-lg p-6 hover:border-black transition-colors">
                  <h2 className="text-xl font-bold text-black mb-3 line-clamp-2">{post.title}</h2>
                  <p className="text-black/60 text-sm line-clamp-3 mb-4">
                    {post.content}
                  </p>
                  <div className="text-xs text-black/40 mb-4">
                    {new Date(post.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => router.push(`/posts/${post.id}`)}
                      className="px-3 py-1.5 text-sm text-black hover:text-black/80 border border-black/20 rounded hover:border-black transition-colors"
                    >
                      View
                    </button>
                    <button
                      onClick={() => router.push(`/posts/${post.id}/edit`)}
                      className="px-3 py-1.5 text-sm bg-black text-white rounded hover:bg-black/90 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(post.id)}
                      className="px-3 py-1.5 text-sm text-black border border-black rounded hover:bg-black hover:text-white transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center">
                <div className="flex gap-2">
                  <button
                    className="px-4 py-2 border border-black rounded-lg text-black hover:bg-black hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    «
                  </button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    let page;
                    if (totalPages <= 7) {
                      page = i + 1;
                    } else if (currentPage <= 4) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 3) {
                      page = totalPages - 6 + i;
                    } else {
                      page = currentPage - 3 + i;
                    }
                    return (
                      <button
                        key={page}
                        className={`px-4 py-2 border border-black rounded-lg transition-colors ${
                          currentPage === page
                            ? 'bg-black text-white'
                            : 'text-black hover:bg-black/10'
                        }`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    className="px-4 py-2 border border-black rounded-lg text-black hover:bg-black hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    »
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setPostToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        loading={deleting}
      />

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

