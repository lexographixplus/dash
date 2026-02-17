import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, Search, MoreHorizontal, ExternalLink, 
  CheckCircle2, Circle, Clock, Trash2 
} from 'lucide-react';
import { 
  getApps, addApp, deleteApp, 
  getProjects, getNotes, addNote, deleteNote, searchAll 
} from '../services/db';
import { AppLink, Project, Note } from '../types';
import Modal from '../components/ui/Modal';
import { DynamicIcon, AVAILABLE_ICONS } from '../components/ui/Icons';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const [apps, setApps] = useState<AppLink[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [isAppModalOpen, setAppModalOpen] = useState(false);
  const [newApp, setNewApp] = useState({ name: '', url: '', category: 'General', icon: 'Globe', notes: '' });
  const [newNoteContent, setNewNoteContent] = useState('');

  const refreshData = useCallback(() => {
    if (searchTerm.trim()) {
      const results = searchAll(searchTerm);
      setApps(results.apps);
      setProjects(results.projects);
      setNotes(results.notes);
    } else {
      setApps(getApps());
      setProjects(getProjects());
      setNotes(getNotes());
    }
  }, [searchTerm]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleAddApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApp.name || !newApp.url) return;
    let formattedUrl = newApp.url;
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = 'https://' + formattedUrl;
    }
    addApp({ ...newApp, url: formattedUrl });
    setAppModalOpen(false);
    setNewApp({ name: '', url: '', category: 'General', icon: 'Globe', notes: '' });
    refreshData();
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;
    addNote(newNoteContent);
    setNewNoteContent('');
    refreshData();
  };

  const handleDeleteApp = (id: number) => {
    if (confirm('Remove this shortcut?')) {
      deleteApp(id);
      refreshData();
    }
  };

  const handleDeleteNote = (id: number) => {
    deleteNote(id);
    refreshData();
  };

  return (
    <div className="space-y-8">
      
      {/* Search Bar */}
      <div className="relative max-w-2xl mx-auto">
        <Search className="absolute left-4 top-3.5 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search apps, projects, tasks..." 
          className="w-full pl-12 pr-4 py-3 rounded-xl border-none shadow-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: Quick Access Apps (5 cols wide) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Quick Access</h2>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {apps.map(app => (
              <div key={app.id} className="group relative flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow cursor-pointer">
                 <button 
                  onClick={(e) => { e.stopPropagation(); handleDeleteApp(app.id); }}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
                <a href={app.url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center w-full">
                  <div className={`p-3 rounded-lg mb-3 ${getCategoryColor(app.category)}`}>
                    <DynamicIcon name={app.icon} className="text-white" size={24} />
                  </div>
                  <span className="font-semibold text-slate-700 dark:text-slate-200 text-center text-sm">{app.name}</span>
                  <span className="text-xs text-slate-400 mt-1 capitalize">{app.category}</span>
                </a>
              </div>
            ))}

            {/* Add Button */}
            <button 
              onClick={() => setAppModalOpen(true)}
              className="flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition-all"
            >
              <Plus size={32} className="mb-2" />
              <span className="text-sm font-medium">Add Shortcut</span>
            </button>
          </div>
        </div>

        {/* Middle Col: Projects (4 cols wide) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Active Projects</h2>
            <Link to="/projects" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">View All</Link>
          </div>

          <div className="space-y-4">
            {projects.slice(0, 3).map(project => {
              const progress = project.totalTasks && project.totalTasks > 0 
                ? Math.round((project.completedTasks! / project.totalTasks) * 100) 
                : 0;

              return (
                <div key={project.id} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-slate-800 dark:text-white">{project.name}</h3>
                    <MoreHorizontal className="text-slate-400 cursor-pointer" size={18} />
                  </div>
                  
                  {/* Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {new Date(project.created_at).toLocaleDateString()}
                    </span>
                    <span className={`px-2 py-1 rounded-full ${
                      project.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                </div>
              );
            })}
            
            <Link 
              to="/projects"
              className="block w-full py-3 text-center bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Manage Projects
            </Link>
          </div>
        </div>

        {/* Right Col: Notes (3 cols wide) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Quick Notes</h2>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col h-[500px]">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {notes.length === 0 ? (
                <div className="text-center text-slate-400 text-sm mt-10">
                  <p>No notes yet.</p>
                  <p>Jot down ideas below.</p>
                </div>
              ) : (
                notes.map(note => (
                  <div key={note.id} className="group flex gap-3 pb-3 border-b border-gray-100 dark:border-slate-700 last:border-0">
                    <div className="mt-1">
                      <Circle size={8} className="text-yellow-400 fill-current" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-700 dark:text-slate-300 break-words whitespace-pre-wrap">{note.content}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{new Date(note.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteNote(note.id)}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity self-start"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>
            
            <div className="p-4 border-t border-gray-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-b-xl">
              <form onSubmit={handleAddNote}>
                <input 
                  type="text" 
                  placeholder="Type a quick note..." 
                  className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 dark:text-white"
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                />
                <button type="submit" className="hidden">Add</button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Add App Modal */}
      <Modal 
        isOpen={isAppModalOpen} 
        onClose={() => setAppModalOpen(false)} 
        title="Add New Shortcut"
      >
        <form onSubmit={handleAddApp} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
            <input 
              required
              type="text" 
              className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
              value={newApp.name}
              onChange={(e) => setNewApp({...newApp, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">URL</label>
            <input 
              required
              type="text" 
              className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
              value={newApp.url}
              onChange={(e) => setNewApp({...newApp, url: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select 
                className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                value={newApp.category}
                onChange={(e) => setNewApp({...newApp, category: e.target.value})}
              >
                <option>General</option>
                <option>Development</option>
                <option>Design</option>
                <option>Communication</option>
                <option>Productivity</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Icon</label>
              <select 
                className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                value={newApp.icon}
                onChange={(e) => setNewApp({...newApp, icon: e.target.value})}
              >
                {AVAILABLE_ICONS.map(icon => (
                  <option key={icon} value={icon}>{icon}</option>
                ))}
              </select>
            </div>
          </div>
          <button 
            type="submit" 
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Shortcut
          </button>
        </form>
      </Modal>
    </div>
  );
};

const getCategoryColor = (cat: string) => {
  switch (cat.toLowerCase()) {
    case 'development': return 'bg-blue-500';
    case 'design': return 'bg-pink-500';
    case 'communication': return 'bg-green-500';
    case 'productivity': return 'bg-purple-500';
    default: return 'bg-slate-500';
  }
};

export default Dashboard;