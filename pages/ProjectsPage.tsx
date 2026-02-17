import React, { useState, useEffect } from 'react';
import { 
  Plus, Calendar, Trash2, CheckCircle2, Circle, 
  ArrowRight, Flag, LayoutList, ChevronDown, ChevronUp 
} from 'lucide-react';
import { 
  getProjects, addProject, deleteProject, 
  getTasksByProject, addTask, toggleTask, deleteTask 
} from '../services/db';
import { Project, Task } from '../types';
import Modal from '../components/ui/Modal';

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // Modals
  const [isProjectModalOpen, setProjectModalOpen] = useState(false);
  const [isTaskModalOpen, setTaskModalOpen] = useState(false);
  
  // Forms
  const [newProject, setNewProject] = useState({ name: '', description: '', status: 'active' });
  const [newTask, setNewTask] = useState({ title: '', due_date: '', priority: 'medium' });

  useEffect(() => {
    const loadedProjects = getProjects();
    setProjects(loadedProjects);
    if (loadedProjects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(loadedProjects[0].id);
    }
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      setTasks(getTasksByProject(selectedProjectId));
    } else {
      setTasks([]);
    }
  }, [selectedProjectId]);

  const refreshProjects = () => {
    const projs = getProjects();
    setProjects(projs);
    // If selected project was deleted, select first available or null
    if (selectedProjectId && !projs.find(p => p.id === selectedProjectId)) {
        setSelectedProjectId(projs.length > 0 ? projs[0].id : null);
    }
  };

  const refreshTasks = () => {
    if (selectedProjectId) {
      setTasks(getTasksByProject(selectedProjectId));
      refreshProjects(); // Update counts
    }
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    addProject(newProject as any);
    setProjectModalOpen(false);
    setNewProject({ name: '', description: '', status: 'active' });
    refreshProjects();
  };

  const handleDeleteProject = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (confirm('Delete project and all its tasks?')) {
      deleteProject(id);
      refreshProjects();
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return;
    addTask({ ...newTask, project_id: selectedProjectId, is_completed: false } as any);
    setTaskModalOpen(false);
    setNewTask({ title: '', due_date: '', priority: 'medium' });
    refreshTasks();
  };

  const handleToggleTask = (id: number, currentStatus: boolean) => {
    toggleTask(id, !currentStatus);
    refreshTasks();
  };

  const handleDeleteTask = (id: number) => {
    deleteTask(id);
    refreshTasks();
  };

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
      
      {/* Projects List (Sidebar style) */}
      <div className="w-full md:w-1/3 lg:w-1/4 flex flex-col bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
          <h2 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <LayoutList size={18} /> Projects
          </h2>
          <button onClick={() => setProjectModalOpen(true)} className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md">
            <Plus size={20} className="text-blue-600" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {projects.map(project => (
            <div 
              key={project.id}
              onClick={() => setSelectedProjectId(project.id)}
              className={`group p-3 rounded-lg cursor-pointer transition-colors border border-transparent ${
                selectedProjectId === project.id 
                ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800' 
                : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}
            >
              <div className="flex justify-between items-start">
                <h3 className={`font-semibold text-sm ${selectedProjectId === project.id ? 'text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'}`}>
                  {project.name}
                </h3>
                <button 
                  onClick={(e) => handleDeleteProject(e, project.id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1 line-clamp-1">{project.description}</p>
              <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-400">
                 <span className={`w-2 h-2 rounded-full ${project.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                 <span>{project.completedTasks}/{project.totalTasks} Tasks</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Task List (Main) */}
      <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col">
        {selectedProject ? (
          <>
            <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{selectedProject.name}</h1>
                <p className="text-slate-500 dark:text-slate-400">{selectedProject.description}</p>
              </div>
              <button 
                onClick={() => setTaskModalOpen(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Plus size={18} />
                New Task
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
               {tasks.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <CheckCircle2 size={48} className="mb-4 text-slate-200 dark:text-slate-700" />
                    <p>No tasks yet. Create one to get started!</p>
                 </div>
               ) : (
                 <div className="space-y-3">
                   {tasks.map(task => (
                     <div 
                        key={task.id} 
                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                          task.is_completed 
                          ? 'bg-slate-50 border-transparent opacity-60 dark:bg-slate-900/50' 
                          : 'bg-white border-slate-100 shadow-sm hover:shadow-md dark:bg-slate-800 dark:border-slate-700'
                        }`}
                      >
                        <button 
                          onClick={() => handleToggleTask(task.id, task.is_completed)}
                          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                            task.is_completed ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-blue-500 dark:border-slate-500'
                          }`}
                        >
                          {task.is_completed && <CheckCircle2 size={16} />}
                        </button>

                        <div className="flex-1">
                           <p className={`font-medium ${task.is_completed ? 'line-through text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                             {task.title}
                           </p>
                           <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                              {task.due_date && (
                                <span className="flex items-center gap-1">
                                  <Calendar size={12} /> {new Date(task.due_date).toLocaleDateString()}
                                </span>
                              )}
                              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                                task.priority === 'high' ? 'bg-red-100 text-red-600' : 
                                task.priority === 'medium' ? 'bg-orange-100 text-orange-600' : 
                                'bg-blue-100 text-blue-600'
                              }`}>
                                {task.priority}
                              </span>
                           </div>
                        </div>

                        <button onClick={() => handleDeleteTask(task.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                          <Trash2 size={18} />
                        </button>
                     </div>
                   ))}
                 </div>
               )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400">
            Select a project to view tasks
          </div>
        )}
      </div>

      {/* Project Modal */}
      <Modal isOpen={isProjectModalOpen} onClose={() => setProjectModalOpen(false)} title="New Project">
        <form onSubmit={handleAddProject} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Project Name</label>
            <input required type="text" className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
              value={newProject.name} onChange={(e) => setNewProject({...newProject, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <textarea className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
              value={newProject.description} onChange={(e) => setNewProject({...newProject, description: e.target.value})} />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Create Project</button>
        </form>
      </Modal>

      {/* Task Modal */}
      <Modal isOpen={isTaskModalOpen} onClose={() => setTaskModalOpen(false)} title="New Task">
        <form onSubmit={handleAddTask} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Task Title</label>
            <input required type="text" className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
              value={newTask.title} onChange={(e) => setNewTask({...newTask, title: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Due Date</label>
              <input type="date" className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                value={newTask.due_date} onChange={(e) => setNewTask({...newTask, due_date: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select className="w-full px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                value={newTask.priority} onChange={(e) => setNewTask({...newTask, priority: e.target.value})}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">Add Task</button>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectsPage;