import Link from 'next/link';

export default function Footer() {
    return (
      <footer className="bg-gradient-to-r from-zinc-900 to-gray-800 border-t border-purple-500/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {/* Brand */}
            <div className="space-y-4">
              <h3 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                ClientProof
              </h3>
              <p className="text-gray-400 text-sm sm:text-base max-w-xs">
                Simplifying client communication for freelancers and agencies worldwide.
              </p>
            </div>
            
            {/* Legal Links */}
            <div className="space-y-4">
              <h4 className="text-white font-semibold text-sm sm:text-base">Legal</h4>
              <div className="space-y-2">
                <Link 
                  href="/terms" 
                  className="block text-gray-400 hover:text-white transition-colors duration-200 text-sm"
                >
                  Terms and Conditions
                </Link>
                <Link 
                  href="/privacy" 
                  className="block text-gray-400 hover:text-white transition-colors duration-200 text-sm"
                >
                  Privacy Policy
                </Link>
              </div>
            </div>
            
            {/* Contact */}
            <div className="space-y-4">
              <h4 className="text-white font-semibold text-sm sm:text-base">Contact</h4>
              <div className="space-y-2">
                <p className="text-gray-400 text-sm">Email:</p>
                <a 
                  href="mailto:support@clientproof.com" 
                  className="text-purple-400 hover:text-purple-300 transition-colors duration-200 text-sm"
                >
                  support@clientproof.com
                </a>
              </div>
            </div>
          </div>
          
          {/* Copyright */}
          <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-purple-500/20">
            <p className="text-center text-gray-400 text-sm">
              © 2025 ClientProof. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    );
  }