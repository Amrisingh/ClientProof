'use client';

import { useState } from 'react';
import { useUser, UserButton } from '@clerk/nextjs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Plus, 
  FileText, 
  Users, 
  Calendar, 
  TrendingUp, 
  Copy, 
  Edit, 
  Trash2, 
  MoreVertical,
  CheckCircle,
  Clock
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useUser();
  const [projects, setProjects] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    clientName: '',
    projectName: '',
    clientEmail: ''
  });

  const stats = [
    {
      title: "Active Projects",
      value: projects.filter(p => p.status === 'active').length.toString(),
      icon: <FileText className="w-6 h-6 text-blue-500" />,
      change: "+2 this month"
    },
    {
      title: "Total Clients",
      value: new Set(projects.map(p => p.clientName)).size.toString(),
      icon: <Users className="w-6 h-6 text-green-500" />,
      change: "+1 this week"
    },
    {
      title: "Completed Projects",
      value: projects.filter(p => p.status === 'completed').length.toString(),
      icon: <Calendar className="w-6 h-6 text-orange-500" />,
      change: "5 this month"
    },
    {
      title: "Completion Rate",
      value: projects.length > 0 ? Math.round((projects.filter(p => p.status === 'completed').length / projects.length) * 100) + '%' : '0%',
      icon: <TrendingUp className="w-6 h-6 text-purple-500" />,
      change: "+3% this month"
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.clientName || !formData.projectName) return;

    const newProject = {
      id: Date.now(),
      clientName: formData.clientName,
      projectName: formData.projectName,
      clientEmail: formData.clientEmail,
      status: 'active',
      createdAt: new Date().toLocaleDateString(),
      updatedAt: new Date().toLocaleDateString(),
      clientLink: `${window.location.origin}/client/${Date.now()}`
    };

    setProjects([...projects, newProject]);
    setFormData({ clientName: '', projectName: '', clientEmail: '' });
    setIsDialogOpen(false);
  };

  const handleStatusChange = (projectId, newStatus) => {
    setProjects(projects.map(project => 
      project.id === projectId 
        ? { ...project, status: newStatus, updatedAt: new Date().toLocaleDateString() }
        : project
    ));
  };

  const handleDelete = (projectId) => {
    setProjects(projects.filter(project => project.id !== projectId));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You can add a toast notification here
  };

  const getStatusIcon = (status) => {
    return status === 'active' ? 
      <Clock className="w-4 h-4 text-blue-500" /> : 
      <CheckCircle className="w-4 h-4 text-green-500" />;
  };

  const getStatusColor = (status) => {
    return status === 'active' ? 'text-blue-500' : 'text-green-500';
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Welcome back, {user?.firstName || 'User'}!
            </h1>
            <p className="text-gray-400 mt-1 sm:mt-2 text-sm sm:text-base">
              Here's what's happening with your projects today.
            </p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4 w-full sm:w-auto">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 flex-1 sm:flex-none text-sm sm:text-base">
                  <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                  <span className="hidden sm:inline">New Project</span>
                  <span className="sm:hidden">New</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="dark-card-bg border-purple-500/20">
                <DialogHeader>
                  <DialogTitle className="text-white text-lg sm:text-xl">Create New Project</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="clientName" className="text-white text-sm sm:text-base">
                      Client Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="clientName"
                      value={formData.clientName}
                      onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                      className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="projectName" className="text-white text-sm sm:text-base">
                      Project Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="projectName"
                      value={formData.projectName}
                      onChange={(e) => setFormData({...formData, projectName: e.target.value})}
                      className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientEmail" className="text-white text-sm sm:text-base">
                      Client Email (Optional)
                    </Label>
                    <Input
                      id="clientEmail"
                      type="email"
                      value={formData.clientEmail}
                      onChange={(e) => setFormData({...formData, clientEmail: e.target.value})}
                      className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2 pt-3 sm:pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsDialogOpen(false)}
                      className="border-gray-600 text-gray-300 hover:bg-gray-800 text-sm sm:text-base w-full sm:w-auto"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base w-full sm:w-auto"
                    >
                      Create Project
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            <UserButton 
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8 sm:w-10 sm:h-10"
                }
              }}
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="dark-card-bg border-purple-500/20">
              <CardContent className="p-3 sm:p-4 lg:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-xs sm:text-sm font-medium">{stat.title}</p>
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white mt-1">{stat.value}</p>
                    <p className="text-xs text-gray-500 mt-1 hidden sm:block">{stat.change}</p>
                  </div>
                  <div className="p-2 sm:p-3 bg-gray-800/50 rounded-lg">
                    {stat.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Projects Section */}
        {projects.length === 0 ? (
          <Card className="dark-card-bg border-purple-500/20">
            <CardContent className="p-6 sm:p-8 lg:p-12 text-center">
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 sm:p-8">
                <Plus className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-500 mx-auto mb-3 sm:mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">Create Your First Project</h3>
                <p className="text-gray-400 mb-3 sm:mb-4 text-sm sm:text-base">Get started by creating a new project for your client</p>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base">
                      <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                      Create New Project
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="dark-card-bg border-purple-500/20 card-hover">
                <CardHeader className="pb-2 sm:pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-base sm:text-lg truncate pr-2">{project.projectName}</CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-white">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="dark-card-bg border-gray-600">
                        <DropdownMenuItem className="text-gray-300 hover:text-white">
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-400 hover:text-red-300"
                          onClick={() => handleDelete(project.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <p className="text-gray-400 text-sm sm:text-base truncate">{project.clientName}</p>
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-xs sm:text-sm">Status:</span>
                    <Select 
                      value={project.status} 
                      onValueChange={(value) => handleStatusChange(project.id, value)}
                    >
                      <SelectTrigger className="w-24 sm:w-32 bg-gray-800/50 border-gray-600 text-white text-xs sm:text-sm">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(project.status)}
                          <SelectValue />
                        </div>
                      </SelectTrigger>
                      <SelectContent className="dark-card-bg border-gray-600">
                        <SelectItem value="active" className="text-gray-300">
                          <div className="flex items-center space-x-1 sm:space-x-2">
                            <Clock className="w-4 h-4 text-blue-500" />
                            <span className="text-xs sm:text-sm">Active</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="completed" className="text-gray-300">
                          <div className="flex items-center space-x-1 sm:space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-xs sm:text-sm">Completed</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Created:</span>
                      <span className="text-gray-300 text-right">{project.createdAt}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Updated:</span>
                      <span className="text-gray-300 text-right">{project.updatedAt}</span>
                    </div>
                  </div>

                  <div className="pt-1 sm:pt-2">
                    <Button
                      onClick={() => copyToClipboard(project.clientLink)}
                      className={`w-full ${project.status === 'active' 
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600' 
                        : 'bg-gray-600 cursor-not-allowed'
                      } text-xs sm:text-sm`}
                      disabled={project.status !== 'active'}
                    >
                      <Copy className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">
                        {project.status === 'active' ? 'Copy Client Link' : 'Link Deactivated'}
                      </span>
                      <span className="sm:hidden">
                        {project.status === 'active' ? 'Copy Link' : 'Deactivated'}
                      </span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}