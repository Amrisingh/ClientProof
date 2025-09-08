'use client';

import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { useState } from 'react';
import { useUser, UserButton } from '@clerk/nextjs';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isSignedIn, isLoaded, user } = useUser();

  return (
    <nav className="fixed top-0 left-0 right-0 z-[9999] glass-effect shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent hover:from-purple-500 hover:to-pink-500 transition-all duration-300">
              ClientProof
            </Link>
          </div>
             
          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white hover:text-purple-400 transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
          
          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-2 lg:space-x-4">
            {!isLoaded ? null : (
              isSignedIn ? (
                <>
                 <Button className="bg-slate-700 text-white hover:bg-gray-800 hover:shadow-[0_0_10px_rgba(200,200,200,0.9)] transition-all duration-300 hover:scale-102">
                  <Link 
                    href="/dashboard" 
                    onClick={() => setIsMenuOpen(false)}
                  >
                   Dashboard
                  </Link>
                 </Button> 
                  <UserButton 
                    appearance={{
                      elements: {
                        avatarBox: "w-8 h-8 m-2"
                      }
                    }}
                  />
                </>
              ) : (
                <>
                  <Link 
                    href="/sign-in"
                    className="bg-gradient-to-r from-indigo-700 to-blue-400 hover:from-indigo-600 hover:to-blue-600 text-white border-0 transition-all duration-200 shadow-lg hover:shadow-xl px-3 lg:px-4 py-2 rounded-md text-sm font-medium min-w-[110px] text-center"
                  >
                    Sign In
                  </Link>
                  <Link 
                    href="/sign-up"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 transition-all duration-200 shadow-lg hover:shadow-xl px-3 lg:px-4 py-2 rounded-md text-sm font-medium min-w-[110px] text-center"
                  >
                    Sign Up
                  </Link>
                </>
              )
            )}
          </div>
        </div>
        
        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-3 bg-gray-900/95 backdrop-blur-sm rounded-lg mt-2 border border-purple-500/20">
              {!isLoaded ? null : (
                isSignedIn ? (
                  <>
                    <Link 
                      href="/dashboard" 
                      className="block text-white hover:text-purple-400 transition-colors px-4 py-3 rounded-md text-sm font-medium text-center"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <div className="flex justify-center py-2">
                      <UserButton 
                        appearance={{
                          elements: {
                            avatarBox: "w-10 h-10"
                          }
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <Link 
                      href="/sign-in"
                      className="block bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white border-0 transition-all duration-200 shadow-lg hover:shadow-xl px-4 py-3 rounded-md text-sm font-medium text-center min-w-[110px]"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link 
                      href="/sign-up"
                      className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 transition-all duration-200 shadow-lg hover:shadow-xl px-4 py-3 rounded-md text-sm font-medium text-center min-w-[110px]"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}