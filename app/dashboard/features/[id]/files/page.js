"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  FileText,
  Link as LinkIcon,
  Edit,
  Trash2,
  Loader2,
  Search,
  Eye,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { AnimatePresence, motion } from "framer-motion";

export default function FilesPage() {
  const { id: projectId } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const [project, setProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingFile, setEditingFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initFetchCount, setInitFetchCount] = useState(0);
  const [uploadType, setUploadType] = useState("file");
  const [formData, setFormData] = useState({
    file: null,
    url: "",
    description: "",
  });
  const [editDescription, setEditDescription] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastScroll, setLastScroll] = useState(0);

  const fetchProject = useCallback(async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data);
      } else {
        toast.error("Project not found");
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("Error fetching project:", error);
      toast.error("Error loading project");
      router.push("/dashboard");
    }
  }, [projectId, router]);

  const fetchFiles = useCallback(async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}/files?sort=${sortOrder}`);
      if (response.ok) {
        const data = await response.json();
        setFiles(data);
      } else {
        toast.error("Failed to fetch files");
      }
    } catch (error) {
      console.error("Error fetching files:", error);
      toast.error("Error fetching files");
    }
  }, [projectId, sortOrder]);

  const filterFiles = useCallback(() => {
    let filtered = files;
    if (searchQuery) {
      filtered = files.filter((f) =>
        (f.originalName || f.url || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.description || "").toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredFiles(filtered);
  }, [files, searchQuery]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      await fetchProject();
      await fetchFiles();
    } finally {
      setLoading(false);
    }
  }, [fetchProject, fetchFiles]);

  // Only show loading spinner on projectId change
  useEffect(() => {
    fetchAll();
  }, [projectId, fetchAll]);

  // On sortOrder change, just fetch files (no loading spinner)
  useEffect(() => {
    fetchFiles();
  }, [sortOrder, fetchFiles]);

  useEffect(() => {
    filterFiles();
  }, [files, searchQuery, filterFiles]);

  const handleUploadTypeChange = (value) => {
    setUploadType(value);
    setFormData({ file: null, url: "", description: "" });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, file: e.target.files[0] });
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploadType === "file" && !formData.file) {
      toast.error("Please select a file");
      return;
    }
    if (uploadType === "link" && !formData.url) {
      toast.error("Please enter a link");
      return;
    }
    try {
      setUploading(true);
      let response;
      if (uploadType === "file") {
        const data = new FormData();
        data.append("file", formData.file);
        data.append("description", formData.description);
        response = await fetch(`/api/projects/${projectId}/files`, {
          method: "POST",
          body: data,
        });
      } else {
        response = await fetch(`/api/projects/${projectId}/files`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: formData.url, description: formData.description }),
        });
      }
      if (response.ok) {
        toast.success("Uploaded successfully!");
        setIsDialogOpen(false);
        setFormData({ file: null, url: "", description: "" });
        fetchFiles();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to upload");
      }
    } catch (error) {
      console.error("Error uploading:", error);
      toast.error("Error uploading");
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (file) => {
    setEditingFile(file);
    setEditDescription(file.description || "");
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingFile) return;
    try {
      setSaving(true);
      const response = await fetch(`/api/projects/${projectId}/files`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: editingFile._id, description: editDescription }),
      });
      if (response.ok) {
        toast.success("Description updated");
        setIsEditDialogOpen(false);
        fetchFiles();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to update");
      }
    } catch (error) {
      console.error("Error editing:", error);
      toast.error("Error editing");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (file) => {
    setFileToDelete(file);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!fileToDelete) return;
    try {
      setDeleting(true);
      const response = await fetch(`/api/projects/${projectId}/files`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: fileToDelete._id }),
      });
      if (response.ok) {
        toast.success("Deleted successfully");
        fetchFiles();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to delete");
      }
    } catch (error) {
      console.error("Error deleting:", error);
      toast.error("Error deleting");
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setFileToDelete(null);
    }
  };

  // Helper for time ago
  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hrs ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1d1d4b] via-[#1a1736] to-[#1f1f50]">
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-6 sm:mb-8 space-y-4 lg:space-y-0">
          <div>
            <div className="flex items-center gap-2 sm:gap-3 mb-2">
              <FileText className="w-6 h-6 sm:w-7 sm:h-7 text-blue-500" />
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                Shared Files
              </h1>
            </div>
            <p className="text-gray-100 text-base sm:text-lg lg:text-xl">
              {project?.projectName} - {project?.clientName}
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base lg:text-lg px-4 sm:px-6 py-2 sm:py-3">
                <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                Add File or Link
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-800 border-gray-600 w-full max-w-md mx-4 sm:w-full" showCloseButton={false}>
              <DialogHeader>
                <DialogTitle className="text-white text-lg sm:text-xl">Add File or Link</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="uploadType" className="text-white text-sm sm:text-base">Type</Label>
                  <Select value={uploadType} onValueChange={handleUploadTypeChange}>
                    <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      <SelectItem value="file" className="text-white hover:bg-gray-700">File</SelectItem>
                      <SelectItem value="link" className="text-white hover:bg-gray-700">Link</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {uploadType === "file" ? (
                  <div className="space-y-2">
                    <Label htmlFor="file" className="text-white text-sm sm:text-base">File</Label>
                    <div className="flex items-center gap-3">
                      <input
                        id="file"
                        name="file"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.mp3,.mp4"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        onClick={() => document.getElementById('file').click()}
                        className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-4 py-2 text-sm sm:text-base"
                      >
                        Choose File
                      </Button>
                      <span className="text-gray-200 text-sm truncate max-w-[150px]">
                        {formData.file ? formData.file.name : "No file selected"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="url" className="text-white text-sm sm:text-base">Link</Label>
                    <Input
                      id="url"
                      name="url"
                      type="url"
                      placeholder="https://..."
                      value={formData.url}
                      onChange={handleInputChange}
                      required
                      className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-white text-sm sm:text-base">Description (Optional)</Label>
                  <div className="mt-2" />
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                  />
                </div>
                <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2 pt-3 sm:pt-4">
                  <Button 
                    type="button" 
                    onClick={() => setIsDialogOpen(false)}
                    className="bg-transparent border border-gray-600 text-gray-200 hover:bg-white hover:text-black rounded-md px-5 py-2 text-base min-w-[96px] transition-colors flex items-center justify-center w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base w-full sm:w-auto"
                    disabled={uploading}
                  >
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add File"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
          {/* Edit Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="bg-gray-800 border-gray-600 max-w-md w-[95vw] sm:w-full mx-4" showCloseButton={false}>
              <DialogHeader>
                <DialogTitle className="text-white text-lg sm:text-xl">Edit Description</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="editDescription" className="text-white text-sm sm:text-base">Description</Label>
                  <div className="mt-2" />
                  <Textarea
                    id="editDescription"
                    name="editDescription"
                    placeholder="Description"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="bg-gray-800/50 border-gray-600 text-white text-sm sm:text-base"
                  />
                </div>
                <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2 pt-3 sm:pt-4">
                  <Button 
                    type="button" 
                    onClick={() => setIsEditDialogOpen(false)}
                    className="bg-transparent border border-gray-600 text-gray-200 hover:bg-white hover:text-black rounded-md px-5 py-2 text-base min-w-[96px] transition-colors flex items-center justify-center w-full sm:w-auto"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base w-full sm:w-auto"
                    disabled={saving}
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Sort Section */}
        <div className="bg-gradient-to-br from-[#141449] via-[#191544] to-[#11113f] border border-cyan-900 rounded-lg p-4 sm:p-6 mb-6 sm:mb-8 backdrop-blur-sm max-w-5xl mx-auto">
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-100 w-4 h-4" />
              <Input
                placeholder="Search files or links..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#151b26] border-gray-600 text-white pl-10 text-sm sm:text-base w-full placeholder:text-gray-400"
              />
            </div>
            {/* Sort Dropdown */}
            <div className="flex items-center justify-end gap-2">
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger className="bg-[#151b26] border-gray-600 text-white text-sm sm:text-base w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-600">
                  <SelectItem value="newest" className="text-white hover:bg-gray-700">Newest</SelectItem>
                  <SelectItem value="oldest" className="text-white hover:bg-gray-700">Oldest</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Files Section */}
        {filteredFiles.length === 0 ? (
          <Card className="bg-[#181e29] border-gray-600 backdrop-blur-sm max-w-4xl mx-auto">
            <CardContent className="p-6 sm:p-8 lg:p-12 text-center">
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 sm:p-8 bg-[#181e29]">
                {files.length === 0 ? (
                  <>
                    <Plus className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-500 mx-auto mb-3 sm:mb-4" />
                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                      Upload Your First File
                    </h3>
                    <p className="text-gray-100 mb-3 sm:mb-4 text-sm sm:text-base">
                      Get started by uploading a file or sharing a link for this project
                    </p>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-sm sm:text-base">
                          <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                          Upload File or Link
                        </Button>
                      </DialogTrigger>
                    </Dialog>
                  </>
                ) : (
                  <>
                    <FileText className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-500 mx-auto mb-3 sm:mb-4" />
                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                      No Files
                    </h3>
                    <p className="text-gray-100 mb-3 sm:mb-4 text-sm sm:text-base">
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
              {filteredFiles.map((file) => (
                <motion.div
                  key={file._id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  layout
                  style={{ width: '100%' }}
                >
                  <Card className="bg-gradient-to-br from-[#171752] via-[#1c1542b6] to-[#121142] border border-gray-600 backdrop-blur-sm transition-all duration-300">
                    <CardContent className="p-4 sm:p-5 lg:p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-3 mb-3 sm:mb-4">
                            {file.type === "file" ? (
                              <FileText className="w-5 h-5 text-blue-400" />
                            ) : (
                              <LinkIcon className="w-5 h-5 text-cyan-400" />
                            )}
                            <h3 className="text-base sm:text-lg font-semibold text-white truncate">
                              {file.type === "file"
                                ? file.originalName || "File"
                                : file.url.replace(/^https?:\/\//, "").split("/")[0]}
                            </h3>
                          </div>
                          <div className="ml-6 space-y-2 sm:space-y-3 text-sm sm:text-base">
                            <div className="flex items-start space-x-2">
                              <span className="text-gray-100 min-w-0 flex-shrink-0">Description:</span>
                              <span className="text-gray-200 flex-1 break-words">
                                {file.description || <span className="italic text-gray-500">No description</span>}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-100">Type:</span>
                              <span className={file.type === "file" ? "text-blue-400" : "text-cyan-400"}>
                                {file.type === "file" ? "File" : "Link"}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-100">Uploaded:</span>
                              <span className="text-gray-200">{getTimeAgo(file.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-3 sm:ml-4 flex-shrink-0">
                          <Button
                            onClick={() => handleEdit(file)}
                            size="sm"
                            className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 p-1.5 h-7 w-7 sm:h-8 sm:w-8"
                          >
                            <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                          </Button>
                          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                            <AlertDialogTrigger asChild>
                              <Button
                                onClick={() => handleDeleteClick(file)}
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
                                  Are you sure you want to delete this file/link? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={confirmDelete} disabled={deleting} className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white">
                                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                          {/* Always open preview in a new tab for all file types. For PDFs, make sure your backend serves with Content-Disposition: inline and Content-Type: application/pdf for browser preview. */}
                          <a
                            href={file.url}
                            className="inline-flex items-center justify-center bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white rounded-md p-1.5 h-7 w-7 sm:h-8 sm:w-8"
                            title="Preview"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                          </a>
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