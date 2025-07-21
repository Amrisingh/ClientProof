import { Inter } from 'next/font/google';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { ClerkProvider } from '@clerk/nextjs';
import "./globals.css";

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'ClientProof - Client Updates Simplified',
  description: 'Give freelancers and agencies a clean way to share real-time updates, files, and progress with clients.',
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
    <html lang="en">
      <body
        className={inter.className}
      >
        <div className="min-h-screen bg-gray-900">
        <Navbar />
        <main className="pt-16">
        {children}
        </main>
        <Footer />
        </div>
      </body>
    </html>
    </ClerkProvider>
  );
}
