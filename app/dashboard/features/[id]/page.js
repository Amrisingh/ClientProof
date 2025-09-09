'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  CheckSquare,
  FileText,
  MessageCircle,
  BarChart3,
  Calendar,
  Loader2
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function FeaturesPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const features = [
    {
      id: 'tasks',
      title: 'Task Manager',
      description: 'Track project tasks, mark completion status, and manage deadlines efficiently.',
      icon: <CheckSquare className="w-8 h-8 text-green-500" />,
      color: 'from-green-500 to-emerald-500',
      hoverColor: 'hover:from-green-600 hover:to-emerald-600'
    },
    {
      id: 'files',
      title: 'Shared Files',
      description: 'Upload, organize and share project files with clients in one secure location.',
      icon: <FileText className="w-8 h-8 text-blue-500" />,
      color: 'from-blue-500 to-cyan-500',
      hoverColor: 'hover:from-blue-600 hover:to-cyan-600'
    },
    {
      id: 'feedback',
      title: 'Feedback and Replies',
      description: 'Collect client feedback, respond to comments, and maintain clear communication.',
      icon: <MessageCircle className="w-8 h-8 text-purple-500" />,
      color: 'from-purple-500 to-violet-500',
      hoverColor: 'hover:from-purple-600 hover:to-violet-600'
    },
    {
      id: 'summary',
      title: 'Weekly Summary',
      description: 'Generate automated weekly progress reports and project status updates.',
      icon: <BarChart3 className="w-8 h-8 text-orange-500" />,
      color: 'from-orange-500 to-red-500',
      hoverColor: 'hover:from-orange-600 hover:to-red-600'
    },
    {
      id: 'timeline',
      title: 'Project Timeline',
      description: 'Visual timeline of project milestones, deadlines, and progress tracking.',
      icon: <Calendar className="w-8 h-8 text-indigo-500" />,
      color: 'from-indigo-500 to-blue-500',
      hoverColor: 'hover:from-indigo-600 hover:to-blue-600'
    }
  ];

  const fetchProject = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/projects/${id}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data);
      } else {
        toast.error('Project not found');
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('Error loading project');
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchProject();
  }, [id, fetchProject]);

  const handleFeatureClick = (featureId) => {
    if (featureId === 'tasks') {
      router.push(`/dashboard/features/${id}/tasks`);
    } else if (featureId === 'files') {
      router.push(`/dashboard/features/${id}/files`);
    }
    // Future: add more features here
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1d1d4b] via-[#1a1736] to-[#1f1f50] flex items-center justify-center">
        <div className="flex items-center space-x-2 text-white">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1d1d4b] via-[#1a1736] to-[#1f1f50] flex items-center justify-center">
        <div className="text-center text-white">
          <h1 className="text-2xl font-bold mb-4">Project Not Found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1d1d4b] via-[#1a1736] to-[#1f1f50]">
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {project.projectName}
            </h1>
            <p className="text-gray-100 mt-1 text-sm sm:text-base">
              Client: {project.clientName}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              project.status === 'active' 
                ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                : 'bg-gray-500/20 text-gray-100 border border-gray-500/30'
            }`}>
              {project.status === 'active' ? 'Active' : 'Completed'}
            </span>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {features.map((feature) => (
            <Card 
              key={feature.id} 
              className="bg-[#20134d] border border-gray-600 backdrop-blur-sm transition-all duration-300 hover:bg-gray-900 hover:shadow-lg cursor-pointer group"
              onClick={() => handleFeatureClick(feature.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-gray-800/50 rounded-lg group-hover:scale-110 transition-transform duration-200">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-white text-lg group-hover:text-purple-300 transition-colors">
                    {feature.title}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-gray-300 text-sm leading-relaxed mb-4">
                  {feature.description}
                </p>
                <div className={`w-full h-1 bg-gradient-to-r ${feature.color} rounded-full opacity-60 group-hover:opacity-100 transition-opacity duration-200`}></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}