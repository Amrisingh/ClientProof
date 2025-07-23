'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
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
  Edit, 
  Trash2, 
  CheckCircle,
  Clock,
  Loader2,
  CheckSquare
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function TasksPage() {
  const { id: projectId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'in-progress'
  });

  useEffect(() => {
    fetchProject();
    fetchTasks();
  }, [projectId]);

  useEffect(() => {
    filterTasks();
  }, [tasks, statusFilter]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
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
    }
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/projects/${projectId}/tasks`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else {
        toast.error('Failed to fetch tasks');
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Error fetching tasks');
    } finally {
      setLoading(false);
    }
  };

  const filterTasks = () => {
    if (statusFilter === 'all') {
      setFilteredTasks(tasks);
    } else {
      setFilteredTasks(tasks.filter(task => task.status === statusFilter));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error('Title and description are required');
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projectId}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const newTask = await response.json();
        setTasks([newTask, ...tasks]);
        setFormData({ title: '', description: '', status: 'in-progress' });
        setIsDialogOpen(false);
        toast.success('Task created successfully!');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to create task');
      }
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error('Error creating task');
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      status: task.status
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error('Title and description are required');
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projectId}/tasks/${editingTask._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updatedTask = await response.json();
        setTasks(tasks.map(t => t._id === updatedTask._id ? updatedTask : t));
        setFormData({ title: '', description: '', status: 'in-progress' });
        setIsEditDialogOpen(false);
        setEditingTask(null);
        toast.success('Task updated successfully!');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update task');
      }
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Error updating task');
    }
  };

  const handleDelete = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      const response = await fetch(`/api/projects/${projectId}/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTasks(tasks.filter(task => task._id !== taskId));
        toast.success('Task deleted successfully!');
      } else {
        toast.error('Failed to delete task');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Error deleting task');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hrs ago`;
    if (diffInHours < 48) return 'Yesterday';
    return formatDate(dateString);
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
    <div className="min-h-screen bg-gray-900">
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-6 sm:mb-8 space-y-4 lg:space-y-0">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <CheckSquare className="w-6 h-6 sm:w-7 sm:h-7 text-green-500" />
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                Task Manager
              </h1>
            </div>
            <p className="text-gray-400 text-sm sm:text-base lg:text-lg">
              {project?.projectName} - {project?.clientName}
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base lg:text-lg px-4 sm:px-6 py-2 sm:py-3">
                <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-800 border-gray-600 max-w-md w-[95vw] sm:w-full mx-4" showCloseButton={false}>
              <DialogHeader>
                <DialogTitle className="text-white text-lg sm:text-xl">Add New Task</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-white text-sm sm:text-base">
                    Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                    placeholder="Enter task title"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-white text-sm sm:text-base">
                    Description <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                    placeholder="Enter task description"
                    required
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
                    Add Task
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Edit Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="bg-gray-800 border-gray-600 max-w-md w-[95vw] sm:w-full mx-4" showCloseButton={false}>
              <DialogHeader>
                <DialogTitle className="text-white text-lg sm:text-xl">Edit Task</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEditSubmit} className="space-y-3 sm:space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="editTitle" className="text-white text-sm sm:text-base">
                    Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="editTitle"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editDescription" className="text-white text-sm sm:text-base">
                    Description <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="editDescription"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                    required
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
                          {formData.status === 'in-progress' ? (
                            <>
                              <Clock className="w-4 h-4 text-blue-500" />
                              <span>In Progress</span>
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
                      <SelectItem value="in-progress" className="text-white hover:bg-gray-700">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-blue-500" />
                          <span>In Progress</span>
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
                      setEditingTask(null);
                      setFormData({ title: '', description: '', status: 'in-progress' });
                    }}
                    className="border-gray-600 text-gray-300 hover:bg-gray-800 text-sm sm:text-base w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base w-full sm:w-auto"
                  >
                    Update Task
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats and Filter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          {/* In Progress Card */}
          <Card 
            className={`bg-gray-800/50 border-gray-600 backdrop-blur-sm cursor-pointer transition-all duration-200 ${
              statusFilter === 'in-progress' ? 'ring-2 ring-blue-500 bg-blue-500/10' : 'hover:bg-gray-800/70'
            }`}
            onClick={() => setStatusFilter(statusFilter === 'in-progress' ? 'all' : 'in-progress')}
          >
            <CardContent className="p-3 sm:p-4 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs sm:text-sm font-medium">In Progress</p>
                  <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white mt-1">
                    {tasks.filter(t => t.status === 'in-progress').length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-gray-800/50 rounded-lg">
                  <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Completed Card */}
          <Card 
            className={`bg-gray-800/50 border-gray-600 backdrop-blur-sm cursor-pointer transition-all duration-200 ${
              statusFilter === 'completed' ? 'ring-2 ring-green-500 bg-green-500/10' : 'hover:bg-gray-800/70'
            }`}
            onClick={() => setStatusFilter(statusFilter === 'completed' ? 'all' : 'completed')}
          >
            <CardContent className="p-3 sm:p-4 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs sm:text-sm font-medium">Completed</p>
                  <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white mt-1">
                    {tasks.filter(t => t.status === 'completed').length}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-gray-800/50 rounded-lg">
                  <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Filter Card */}
          <Card className="bg-gray-800/50 border-gray-600 backdrop-blur-sm sm:col-span-2 lg:col-span-1">
            <CardContent className="p-3 sm:p-4 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs sm:text-sm font-medium">Filter</p>
                  <p className="text-sm sm:text-base text-white mt-1 capitalize">
                    {statusFilter === 'all' ? 'All Tasks' : statusFilter.replace('-', ' ')}
                  </p>
                </div>
                <Button
                  onClick={() => setStatusFilter('all')}
                  variant="outline"
                  size="sm"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700 text-xs sm:text-sm"
                >
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tasks Section */}
        {filteredTasks.length === 0 ? (
          <Card className="bg-gray-800/50 border-gray-600 backdrop-blur-sm">
            <CardContent className="p-6 sm:p-8 lg:p-12 text-center">
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 sm:p-8">
                <CheckSquare className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-500 mx-auto mb-3 sm:mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                  {tasks.length === 0 ? 'No Tasks Yet' : `No ${statusFilter === 'all' ? '' : statusFilter.replace('-', ' ')} Tasks`}
                </h3>
                <p className="text-gray-400 mb-3 sm:mb-4 text-sm sm:text-base">
                  {tasks.length === 0 ? 'Create your first task to get started' : 'Try changing the filter or create a new task'}
                </p>
                {tasks.length === 0 && (
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base">
                      <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                      Add Task
                    </Button>
                  </DialogTrigger>
                </Dialog>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {filteredTasks.map((task) => (
              <Card key={task._id} className="bg-gray-800/30 border-gray-600 backdrop-blur-sm transition-all duration-300 hover:bg-gray-800/50">
                <CardContent className="p-4 sm:p-5 lg:p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-3 mb-3 sm:mb-4">
                        <div className={`w-3 h-3 rounded-full ${
                          task.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500'
                        }`}></div>
                        <h3 className="text-base sm:text-lg font-semibold text-white truncate">
                          "{task.title}"
                        </h3>
                      </div>
                      
                      <div className="ml-6 space-y-2 sm:space-y-3 text-sm sm:text-base">
                        <div className="flex items-start space-x-2">
                          <span className="text-gray-400 min-w-0 flex-shrink-0">Description:</span>
                          <span className="text-gray-300 flex-1 break-words">
                            {task.description.split(' ').map((word, index) => (
                              <span key={index} className={
                                word === 'on' || word === 'and' ? 'text-blue-400' : ''
                              }>
                                {word}{' '}
                              </span>
                            ))}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400">Status:</span>
                          <div className="flex items-center space-x-1">
                            {task.status === 'in-progress' ? (
                              <>
                                <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                                <span className="text-blue-400">In Progress</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-500" />
                                <span className="text-green-400">Completed</span>
                              </>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className="text-blue-400">Last updated:</span>
                          <span className="text-gray-300">{getTimeAgo(task.updatedAt)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1 sm:space-x-2 ml-3 sm:ml-4 flex-shrink-0">
                      <Button
                        onClick={() => handleEdit(task)}
                        size="sm"
                        className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 p-1.5 h-7 w-7 sm:h-8 sm:w-8"
                      >
                        <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                      </Button>
                      <Button
                        onClick={() => handleDelete(task._id)}
                        size="sm"
                        className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 p-1.5 h-7 w-7 sm:h-8 sm:w-8"
                      >
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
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