'use client';

import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center dark-gradient-bg">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-white/80">Sign in to your ClientProof account</p>
        </div>
        <div className="flex justify-center">
          <SignIn 
            appearance={{
              elements: {
                rootBox: "mx-auto",
                card: "bg-white/10 backdrop-blur-lg border border-white/20 shadow-xl",
                headerTitle: "text-white",
                headerSubtitle: "text-white/80",
                socialButtonsBlockButton: "bg-white/10 border-white/20 text-white hover:bg-white/20",
                formButtonPrimary: "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600",
                formFieldInput: "bg-white/10 border-white/20 text-white placeholder:text-white/60",
                formFieldLabel: "text-white",
                identityPreviewText: "text-white",
                formResendCodeLink: "text-purple-300 hover:text-purple-200",
                footerActionLink: "text-purple-300 hover:text-purple-200"
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}