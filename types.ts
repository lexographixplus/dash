export interface AppLink {
  id: number;
  name: string;
  url: string;
  category: string;
  icon: string; // Stored as a string key for Lucide icons
  notes?: string;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'on_hold';
  created_at: string;
  // Computed fields
  totalTasks?: number;
  completedTasks?: number;
}

export interface Task {
  id: number;
  project_id: number;
  title: string;
  is_completed: boolean;
  due_date: string;
  priority: 'low' | 'medium' | 'high';
}

export interface Note {
  id: number;
  content: string;
  project_id?: number | null;
  created_at: string;
}

// Global window extension for sql.js
declare global {
  interface Window {
    initSqlJs: (config: any) => Promise<any>;
  }
}