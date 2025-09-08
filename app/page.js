'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Paperclip, MessageCircle, Brain, Calendar, Clock, TrendingUp, DollarSign, Globe } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const features = [
    {
      icon: <CheckCircle className="w-8 h-8 text-green-500" />,
      title: "Tasks",
      description: "Track what's done, what's next — real-time updates."
    },
    {
      icon: <Paperclip className="w-8 h-8 text-blue-500" />,
      title: "Files", 
      description: "Share everything in one place — designs, docs, code."
    },
    {
      icon: <MessageCircle className="w-8 h-8 text-purple-500" />,
      title: "Feedback",
      description: "Clients react & comment without back-and-forth."
    },
    {
      icon: <Brain className="w-8 h-8 text-pink-500" />,
      title: "Summary",
      description: "AI-generated weekly recaps — no more writing updates."
    },
    {
      icon: <Calendar className="w-8 h-8 text-indigo-500" />,
      title: "Timeline",
      description: "A visual log of the full project — clean and chronological."
    }
  ];

  const benefits = [
    {
      icon: <Clock className="w-8 h-8 text-yellow-500" />,
      title: "Save Time Every Week",
      description: "No more typing updates or compiling status reports manually."
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-green-500" />,
      title: "Look Professional", 
      description: "A polished experience that makes you stand out from other freelancers."
    },
    {
      icon: <DollarSign className="w-8 h-8 text-emerald-500" />,
      title: "Win Repeat Work",
      description: "Better communication = happier clients = more projects."
    },
    {
      icon: <Globe className="w-8 h-8 text-blue-500" />,
      title: "Works Anywhere",
      description: "Whether you're a solo dev or a full-stack agency, ClientProof adapts to your flow."
    }
  ];


  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 sm:py-20 lg:py-32 overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-black">
        <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/10 via-transparent to-blue-900/10 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-6 sm:space-y-8">
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold leading-tight">
              <span className="text-white">
                Client updates
              </span>
              <br />
              <span className="text-white">
                simplified.
              </span>
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl text-white/90 max-w-4xl mx-auto leading-relaxed px-4">
              No more long email threads, messy chats, or status confusion.
            </p>
            <p className="text-base sm:text-lg md:text-xl text-white/80 max-w-3xl mx-auto px-4">
              ClientProof gives freelancers and agencies a clean way to share real-time updates, files, and progress with clients — via a simple link.
            </p>
            <div className="flex justify-center mt-8 sm:mt-10 px-4">
              <Button
                size="lg"
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 transition-all duration-200 shadow-lg hover:shadow-xl px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold w-full sm:w-auto max-w-xs cursor-pointer"
                onClick={() => router.push('/sign-up')}
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-20 relative bg-gradient-to-tr from-gray-950 via-gray-900 to-gray-950">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-white mb-4 px-4">
              Features Highlight
            </h2>
            <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto px-4">
              Everything you need to keep your clients informed and engaged
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-[#1a1a3d]/90 border border-gray-700 backdrop-blur-sm card-hover shadow-lg hover:shadow-xl">
                <CardContent className="p-6 sm:p-8 space-y-4">
                  <div className="flex items-center space-x-3">
                    {feature.icon}
                    <h3 className="text-lg sm:text-xl font-semibold text-white">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-16 sm:py-20 relative bg-gradient-to-tr from-gray-900 via-gray-800 to-gray-900">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-white mb-4 px-4">
              Why Choose Us
            </h2>
            <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto px-4">
              Join thousands of freelancers and agencies who&apos;ve transformed their client relationships
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {benefits.map((benefit, index) => (
              <Card key={index} className="bg-[#111827]/90 border border-gray-700 backdrop-blur-sm card-hover shadow-lg hover:shadow-xl">
                <CardContent className="p-6 sm:p-8 space-y-4">
                  <div className="flex items-center space-x-4">
                    {benefit.icon}
                    <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-white">
                      {benefit.title}
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base md:text-lg text-gray-300 leading-relaxed">
                    {benefit.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
