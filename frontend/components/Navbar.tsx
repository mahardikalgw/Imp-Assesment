'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <div className="navbar bg-white border-b border-black sticky top-0 z-40">
      <div className="navbar-start">
        <Link href="/posts" className="text-xl font-bold text-black hover:text-black/80 flex items-center gap-2 px-4 py-2">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l11.963-11.963z" />
          </svg>
          Blog App
        </Link>
      </div>
      {user && (
        <div className="navbar-center hidden lg:flex">
          <div className="flex gap-1">
            <Link
              href="/posts"
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                pathname === '/posts' 
                  ? 'text-black border-b-2 border-black' 
                  : 'text-black/60 hover:text-black'
              }`}
            >
              My Posts
            </Link>
            <Link
              href="/posts/new"
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                pathname === '/posts/new' 
                  ? 'text-black border-b-2 border-black' 
                  : 'text-black/60 hover:text-black'
              }`}
            >
              New Post
            </Link>
          </div>
        </div>
      )}
      <div className="navbar-end">
        {user ? (
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold cursor-pointer hover:bg-black/90 transition-colors">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow-lg bg-white border border-black rounded-lg w-64">
              <li className="px-3 py-2 border-b border-black/20">
                <span className="font-semibold text-black">{user.name}</span>
              </li>
              <li className="px-3 py-1">
                <span className="text-xs text-black/60">{user.email}</span>
              </li>
              <li className="px-3 py-2 mt-2">
                <button onClick={handleSignOut} className="text-black hover:text-black/80 flex items-center gap-2 w-full text-left">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                  </svg>
                  Sign Out
                </button>
              </li>
            </ul>
          </div>
        ) : (
          <div className="flex gap-2">
            <Link href="/login" className="px-4 py-2 text-sm font-medium text-black hover:text-black/80">
              Sign In
            </Link>
            <Link href="/signup" className="px-4 py-2 text-sm font-medium bg-black text-white rounded-lg hover:bg-black/90 transition-colors">
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

