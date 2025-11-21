'use client';

import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { Zap, Menu, X, User, LogOut } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container-custom">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Zap className="h-8 w-8 text-primary-600" />
            <span className="text-2xl font-bold text-primary-600">Swapskil</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard" className="text-gray-700 hover:text-primary-600 transition">
                  Dashboard
                </Link>
                <Link href="/explore" className="text-gray-700 hover:text-primary-600 transition">
                  Explore
                </Link>
                <Link href="/swaps" className="text-gray-700 hover:text-primary-600 transition">
                  My Swaps
                </Link>
                <Link href="/chat" className="text-gray-700 hover:text-primary-600 transition">
                  Messages
                </Link>
                
                {/* User Menu */}
                <div className="flex items-center space-x-4">
                  <Link href="/profile" className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 transition">
                    <User className="h-5 w-5" />
                    <span>{user?.full_name || user?.email}</span>
                  </Link>
                  <button onClick={handleLogout} className="text-gray-700 hover:text-red-600 transition">
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-700 hover:text-primary-600 transition">
                  Login
                </Link>
                <Link href="/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard" className="block py-2 text-gray-700 hover:text-primary-600">
                  Dashboard
                </Link>
                <Link href="/explore" className="block py-2 text-gray-700 hover:text-primary-600">
                  Explore
                </Link>
                <Link href="/swaps" className="block py-2 text-gray-700 hover:text-primary-600">
                  My Swaps
                </Link>
                <Link href="/chat" className="block py-2 text-gray-700 hover:text-primary-600">
                  Messages
                </Link>
                <Link href="/profile" className="block py-2 text-gray-700 hover:text-primary-600">
                  Profile
                </Link>
                <button onClick={handleLogout} className="block w-full text-left py-2 text-red-600">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block py-2 text-gray-700 hover:text-primary-600">
                  Login
                </Link>
                <Link href="/register" className="block py-2 text-gray-700 hover:text-primary-600">
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}


