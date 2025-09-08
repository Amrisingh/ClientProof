'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from "@/components/ui/textarea";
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
  CheckSquare, 
  Search,
  Filter
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { AnimatePresence, motion } from "framer-motion";

export default function TasksPage() {
  const { id: projectId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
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
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editSaving, setEditSaving] = useState(false);

  const fetchProject = useCallback(async () => {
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
      router.push('/dashboard');
    }
  }, [projectId, router]);

  const fetchTasks = useCallback(async () => {
    try {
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
    }
  }, [projectId]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      await fetchProject();
      await fetchTasks();
    } finally {
      setLoading(false);
    }
  }, [fetchProject, fetchTasks]);

  const filterTasks = useCallback(() => {
    let filtered = tasks;
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter);
    }
    
    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    setFilteredTasks(filtered);
  }, [tasks, statusFilter, searchQuery]);

  useEffect(() => {
    fetchAll();
  }, [projectId, fetchAll]);

  useEffect(() => {
    filterTasks();
  }, [tasks, searchQuery, statusFilter, filterTasks]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error('Title and description are required');
      return;
    }

    try {
      setSaving(true);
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
    } finally {
      setSaving(false);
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
      setEditSaving(true);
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
    } finally {
      setEditSaving(false);
    }
  };

  const handleDeleteClick = (task) => {
    setTaskToDelete(task);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;
    try {
      setDeleting(true);
      const response = await fetch(`/api/projects/${projectId}/tasks/${taskToDelete._id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setTasks(tasks.filter(task => task._id !== taskToDelete._id));
        toast.success('Task deleted successfully!');
      } else {
        toast.error('Failed to delete task');
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Error deleting task');
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setTaskToDelete(null);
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
      <div className="min-h-screen bg-gradient-to-tr from-[#1b1b3f] via-[#14102b] to-[#18132c] flex items-center justify-center">
        <div className="flex items-center space-x-2 text-white">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-tr from-[#1b1b3f] via-[#14102b] to-[#18132c]">
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-6 sm:mb-8 space-y-4 lg:space-y-0">
          <div>
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <CheckSquare className="w-6 h-6 sm:w-7 sm:h-7 text-green-500" />
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                Task Manager
              </h1>
            </div>
            <p className="text-white text-base sm:text-lg lg:text-xl">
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
            <DialogContent className="bg-gray-800 border-gray-600 w-full max-w-md mx-4 sm:w-full" showCloseButton={false}>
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
                  <div className="mt-2" />
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                  />
                </div>
                <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2 pt-3 sm:pt-4">
                  <Button 
                    type="button" 
                    onClick={() => setIsDialogOpen(false)}
                    className="bg-transparent border border-gray-600 text-gray-200 hover:bg-gray-100 hover:text-black rounded-md px-5 py-2 text-base min-w-[96px] transition-colors flex items-center justify-center w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base w-full sm:w-auto"
                    disabled={saving}
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Task"}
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
                  <div className="mt-2" />
                  <Textarea
                    id="editDescription"
                    name="editDescription"
                    placeholder="Description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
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
                    onClick={() => {
                      setIsEditDialogOpen(false);
                      setEditingTask(null);
                      setFormData({ title: '', description: '', status: 'in-progress' });
                    }}
                    className="bg-transparent border border-gray-600 text-gray-200 hover:bg-gray-100 hover:text-black rounded-md px-5 py-2 text-base min-w-[96px] transition-colors flex items-center justify-center w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base w-full sm:w-auto"
                    disabled={editSaving}
                  >
                    {editSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Task"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-gradient-to-br from-[#141449] via-[#191544] to-[#11113f] border border-cyan-900 rounded-lg p-4 sm:p-6 mb-6 sm:mb-8 backdrop-blur-sm max-w-5xl mx-auto">
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white w-4 h-4" />
              <Input
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#110f25] border-gray-600 text-white pl-10 text-sm sm:text-base w-full placeholder:text-gray-400"
              />
            </div>
            
            {/* Filter Dropdown */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-300 w-4 h-4 z-10" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-[#110f25] border-gray-600 text-white text-sm sm:text-base w-full pl-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-600">
                  <SelectItem value="all" className="text-white hover:bg-gray-700">
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-500 to-green-500" />
                      <span>All</span>
                    </div>
                  </SelectItem>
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
            
            {/* Task Counts */}
            <div className="flex flex-col lg:flex-row items-center justify-center lg:justify-end gap-2 lg:gap-8 text-sm sm:text-base pr-0 lg:pr-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span className="text-white whitespace-nowrap">In Progress:</span>
                <span className="text-white font-semibold">
                  {tasks.filter(t => t.status === 'in-progress').length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-white whitespace-nowrap">Completed:</span>
                <span className="text-white font-semibold">
                  {tasks.filter(t => t.status === 'completed').length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tasks Section */}
        {filteredTasks.length === 0 ? (
          <Card className="bg-[#000000] border-gray-600 backdrop-blur-sm max-w-4xl mx-auto">
            <CardContent className="p-6 sm:p-8 lg:p-12 text-center">
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 sm:p-8 bg-[#181e29]">
                {tasks.length === 0 ? (
                  <>
                    <Plus className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-500 mx-auto mb-3 sm:mb-4" />
                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                      Create Your First Task
                    </h3>
                    <p className="text-white mb-3 sm:mb-4 text-sm sm:text-base">
                      Get started by creating a new task for this project
                    </p>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base">
                          <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                          Create New Task
                        </Button>
                      </DialogTrigger>
                    </Dialog>
                  </>
                ) : (
                  <>
                    <CheckSquare className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-500 mx-auto mb-3 sm:mb-4" />
                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                      No Tasks
                    </h3>
                    <p className="text-white mb-3 sm:mb-4 text-sm sm:text-base">
                      Try adjusting your search or filter criteria
                    </p>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <AnimatePresence initial={false}>
            <div className="space-y-6 max-w-4xl mx-auto">
              {filteredTasks.map((task) => (
                <motion.div
                  key={task._id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  layout
                  style={{ width: '100%' }}
                >
                  <Card className="bg-gradient-to-br from-[#171752] via-[#111847] to-[#0e1842] border border-gray-600 backdrop-blur-sm transition-all duration-300">
                    <CardContent className="p-4 sm:p-5 lg:p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-3 mb-3 sm:mb-4">
                            <div className={`w-3 h-3 rounded-full ${
                              task.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'
                            }`}></div>
                            <h3 className="text-base sm:text-lg font-semibold text-white truncate">
                              {task.title}
                            </h3>
                          </div>
                          
                          <div className="ml-6 space-y-2 sm:space-y-3 text-sm sm:text-base">
                            <div className="flex items-start space-x-2">
                              <span className="text-white min-w-0 flex-shrink-0">Description:</span>
                              <span className="text-gray-200 flex-1 break-words">
                                {task.description.split(' ').map((word, index) => (
                                  <span key={index} className='break-all'>
                                    {word}{' '}
                                  </span>
                                ))}
                              </span>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <span className="text-white">Status:</span>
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
                              <span className="text-white">Last updated:</span>
                              <span className="text-gray-200">{getTimeAgo(task.updatedAt)}</span>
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
                          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                            <AlertDialogTrigger asChild>
                              <Button
                                onClick={() => handleDeleteClick(task)}
                                size="sm"
                                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 p-1.5 h-7 w-7 sm:h-8 sm:w-8"
                              >
                                <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Confirmation</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this task? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={confirmDelete} disabled={deleting} className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-700 hover:to-red-800 text-white">
                                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}