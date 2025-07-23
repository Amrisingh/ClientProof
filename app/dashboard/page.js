'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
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
  Plus, 
  FileText, 
  Copy, 
  Edit, 
  Trash2, 
  CheckCircle,
  Clock,
  Loader2
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useUser();
  const [projects, setProjects] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    clientName: '',
    projectName: '',
    clientEmail: '',
    status: 'active'
  });

  const stats = [
    {
      title: "Active Projects",
      value: projects.filter(p => p.status === 'active').length.toString(),
      icon: <Clock className="w-6 h-6 text-blue-500" />,
    },
    {
      title: "Completed Projects",
      value: projects.filter(p => p.status === 'completed').length.toString(),
      icon: <CheckCircle className="w-6 h-6 text-green-500" />,
    }
  ];

  // Fetch projects on component mount
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/projects');
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      } else {
        toast.error('Failed to fetch projects');
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      toast.error('Error fetching projects');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.clientName || !formData.projectName) {
      toast.error('Client name and project name are required');
      return;
    }

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newProject = await response.json();
        setProjects([newProject, ...projects]);
        setFormData({ clientName: '', projectName: '', clientEmail: '', status: 'active' });
        setIsDialogOpen(false);
        toast.success('Project created successfully!');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to create project');
      }
    } catch (error) {
      console.error('Error creating project:', error);
      toast.error('Error creating project');
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      clientName: project.clientName,
      projectName: project.projectName,
      clientEmail: project.clientEmail || '',
      status: project.status
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!formData.clientName || !formData.projectName) {
      toast.error('Client name and project name are required');
      return;
    }

    try {
      const response = await fetch(`/api/projects/${editingProject._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updatedProject = await response.json();
        setProjects(projects.map(p => p._id === updatedProject._id ? updatedProject : p));
        setFormData({ clientName: '', projectName: '', clientEmail: '', status: 'active' });
        setIsEditDialogOpen(false);
        setEditingProject(null);
        toast.success('Project updated successfully!');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update project');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Error updating project');
    }
  };

  const handleStatusChange = async (projectId, newStatus) => {
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const updatedProject = await response.json();
        setProjects(projects.map(p => p._id === updatedProject._id ? updatedProject : p));
        toast.success('Status updated successfully!');
      } else {
        toast.error('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Error updating status');
    }
  };

  const handleDelete = async (projectId) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setProjects(projects.filter(project => project._id !== projectId));
        toast.success('Project deleted successfully!');
      } else {
        toast.error('Failed to delete project');
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      toast.error('Error deleting project');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Client link copied to clipboard!');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-2 text-white">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 ">
      <Toaster position="top-right" />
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
              <DialogContent className="bg-gray-800 border-gray-600 max-w-md w-[95vw] sm:w-full" showCloseButton={false}>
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

            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="bg-gray-800 border-gray-600 max-w-md w-[95vw] sm:w-full" showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle className="text-white text-lg sm:text-xl">Edit Project</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleEditSubmit} className="space-y-3 sm:space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="editClientName" className="text-white text-sm sm:text-base">
                      Client Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="editClientName"
                      value={formData.clientName}
                      onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                      className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editProjectName" className="text-white text-sm sm:text-base">
                      Project Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="editProjectName"
                      value={formData.projectName}
                      onChange={(e) => setFormData({...formData, projectName: e.target.value})}
                      className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editClientEmail" className="text-white text-sm sm:text-base">
                      Client Email (Optional)
                    </Label>
                    <Input
                      id="editClientEmail"
                      type="email"
                      value={formData.clientEmail}
                      onChange={(e) => setFormData({...formData, clientEmail: e.target.value})}
                      className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editStatus" className="text-white text-sm sm:text-base">
                      Status
                    </Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({...formData, status: value})}
                    >
                      <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base">
                        <SelectValue>
                          <div className="flex items-center space-x-2">
                            {formData.status === 'active' ? (
                              <>
                                <Clock className="w-4 h-4 text-blue-500" />
                                <span>Active</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                <span>Completed</span>
                              </>
                            )}
                          </div>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-600">
                        <SelectItem value="active" className="text-white hover:bg-gray-700">
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-blue-500" />
                            <span>Active</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="completed" className="text-white hover:bg-gray-700">
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span>Completed</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2 pt-3 sm:pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setIsEditDialogOpen(false);
                        setEditingProject(null);
                        setFormData({ clientName: '', projectName: '', clientEmail: '' });
                      }}
                      className="border-gray-600 text-gray-300 hover:bg-gray-800 text-sm sm:text-base w-full sm:w-auto"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit"
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base w-full sm:w-auto"
                    >
                      Update Project
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="bg-gray-800/50 border-gray-600 backdrop-blur-sm">
              <CardContent className="p-3 sm:p-4 lg:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-xs sm:text-sm font-medium">{stat.title}</p>
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white mt-1">{stat.value}</p>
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
          <Card className="bg-gray-800/50 border-gray-600 backdrop-blur-sm">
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
              <Card key={project._id} className="bg-gray-800/30 border-gray-600 backdrop-blur-sm transition-all duration-300 hover:bg-gray-800/50 hover:shadow-lg">
                <CardHeader className="pb-2 sm:pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-white text-base sm:text-lg truncate">{project.projectName}</CardTitle>
                      <p className="text-gray-400 text-sm sm:text-base truncate">{project.clientName}</p>
                    </div>
                    <div className="flex items-center space-x-1 ml-2 flex-shrink-0">
                      <Button
                        onClick={() => handleEdit(project)}
                        size="sm"
                        className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 p-1.5 h-7 w-7"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        onClick={() => handleDelete(project._id)}
                        size="sm"
                        className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 p-1.5 h-7 w-7 ml-2"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  {/* Status Display */}
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-gray-400">Status:</span>
                    <div className="flex items-center space-x-1">
                      {project.status === 'active' ? (
                        <>
                          <Clock className="w-3 h-3 text-blue-500" />
                          <span className="text-blue-400 ">Active</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          <span className="text-green-400">Completed</span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Created:</span>
                      <span className="text-gray-300 text-right">{formatDate(project.createdAt)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Updated:</span>
                      <span className="text-gray-300 text-right">{formatDate(project.updatedAt)}</span>
                    </div>
                  </div>


                  <div className="pt-1 sm:pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Button
                        onClick={() => copyToClipboard(project.clientLink)}
                        className={`${project.status === 'active' 
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600' 
                          : 'bg-gray-600 cursor-not-allowed'
                        } text-xs sm:text-sm`}
                        disabled={project.status !== 'active'}
                      >
                        <Copy className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                        <span className="hidden sm:inline">
                          {project.status === 'active' ? 'Copy Link' : 'Deactivated'}
                        </span>
                        <span className="sm:hidden">
                          {project.status === 'active' ? 'Copy' : 'Off'}
                        </span>
                      </Button>
                      <Button
                        onClick={() => window.location.href = `/dashboard/features/${project._id}`}
                        className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-xs sm:text-sm"
                      >
                        <FileText className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                        <span className="hidden sm:inline">Open</span>
                        <span className="sm:hidden">Open</span>
                      </Button>
                    </div>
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