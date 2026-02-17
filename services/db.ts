import { AppLink, Project, Task, Note } from '../types';

let db: any = null;
const DB_STORAGE_KEY = 'personal_dashboard_sqlite_db';

// Helper to save DB to localStorage
const saveToStorage = () => {
  if (!db) return;
  const data = db.export();
  const binaryString = Array.from(data)
    .map((byte: any) => String.fromCharCode(byte))
    .join('');
  localStorage.setItem(DB_STORAGE_KEY, btoa(binaryString));
};

export const initDB = async (): Promise<void> => {
  if (db) return;

  const SQL = await window.initSqlJs({
    locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
  });

  const savedDb = localStorage.getItem(DB_STORAGE_KEY);
  
  if (savedDb) {
    const binaryString = atob(savedDb);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    db = new SQL.Database(bytes);
  } else {
    db = new SQL.Database();
    initTables();
    seedData();
  }
};

const initTables = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS apps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      url TEXT,
      category TEXT,
      icon TEXT,
      notes TEXT
    );
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      description TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER,
      title TEXT,
      is_completed INTEGER DEFAULT 0,
      due_date TEXT,
      priority TEXT,
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER,
      content TEXT,
      created_at TEXT,
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL
    );
  `);
  saveToStorage();
};

const seedData = () => {
  const now = new Date().toISOString();
  db.run(`
    INSERT INTO apps (name, url, category, icon, notes) VALUES 
    ('Gmail', 'https://mail.google.com', 'Communication', 'Mail', 'Personal email'),
    ('GitHub', 'https://github.com', 'Development', 'Github', 'Code repos'),
    ('Figma', 'https://figma.com', 'Design', 'PenTool', 'Design mocks');

    INSERT INTO projects (name, description, status, created_at) VALUES 
    ('Website Redesign', 'Overhaul the company landing page', 'active', '${now}'),
    ('Q4 Marketing Plan', 'Prepare assets for holiday season', 'active', '${now}');

    INSERT INTO tasks (project_id, title, is_completed, due_date, priority) VALUES 
    (1, 'Create wireframes', 1, '${now}', 'high'),
    (1, 'Review color palette', 0, '${now}', 'medium'),
    (1, 'Implement responsive navbar', 0, '${now}', 'high'),
    (2, 'Draft email copy', 0, '${now}', 'low');

    INSERT INTO notes (content, created_at) VALUES 
    ('Remember to check the contrast ratios for the new theme.', '${now}'),
    ('Meeting notes from Monday sync: focus on mobile-first.', '${now}');
  `);
  saveToStorage();
};

// Generic query helper
const query = (sql: string, params: any[] = []): any[] => {
  if (!db) return [];
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const result = [];
  while (stmt.step()) {
    result.push(stmt.getAsObject());
  }
  stmt.free();
  return result;
};

// CRUD Operations

// Apps
export const getApps = (): AppLink[] => query('SELECT * FROM apps ORDER BY name ASC');
export const addApp = (app: Omit<AppLink, 'id'>) => {
  db.run('INSERT INTO apps (name, url, category, icon, notes) VALUES (?, ?, ?, ?, ?)', [app.name, app.url, app.category, app.icon, app.notes]);
  saveToStorage();
};
export const deleteApp = (id: number) => {
  db.run('DELETE FROM apps WHERE id = ?', [id]);
  saveToStorage();
};

// Projects
export const getProjects = (): Project[] => {
  const projects = query('SELECT * FROM projects ORDER BY created_at DESC');
  return projects.map((p: any) => {
    const counts = query('SELECT COUNT(*) as total, SUM(is_completed) as completed FROM tasks WHERE project_id = ?', [p.id])[0];
    return {
      ...p,
      totalTasks: counts.total || 0,
      completedTasks: counts.completed || 0
    };
  });
};
export const addProject = (project: Omit<Project, 'id' | 'created_at' | 'totalTasks' | 'completedTasks'>) => {
  db.run('INSERT INTO projects (name, description, status, created_at) VALUES (?, ?, ?, ?)', [project.name, project.description, project.status, new Date().toISOString()]);
  saveToStorage();
};
export const updateProjectStatus = (id: number, status: string) => {
  db.run('UPDATE projects SET status = ? WHERE id = ?', [status, id]);
  saveToStorage();
};
export const deleteProject = (id: number) => {
  db.run('DELETE FROM projects WHERE id = ?', [id]);
  saveToStorage();
};

// Tasks
export const getTasksByProject = (projectId: number): Task[] => query('SELECT * FROM tasks WHERE project_id = ? ORDER BY is_completed ASC, priority DESC', [projectId]);
export const getAllTasks = (): Task[] => query('SELECT * FROM tasks ORDER BY due_date ASC');
export const addTask = (task: Omit<Task, 'id'>) => {
  db.run('INSERT INTO tasks (project_id, title, is_completed, due_date, priority) VALUES (?, ?, ?, ?, ?)', [task.project_id, task.title, 0, task.due_date, task.priority]);
  saveToStorage();
};
export const toggleTask = (id: number, isCompleted: boolean) => {
  db.run('UPDATE tasks SET is_completed = ? WHERE id = ?', [isCompleted ? 1 : 0, id]);
  saveToStorage();
};
export const deleteTask = (id: number) => {
  db.run('DELETE FROM tasks WHERE id = ?', [id]);
  saveToStorage();
};

// Notes
export const getNotes = (): Note[] => query('SELECT * FROM notes ORDER BY created_at DESC');
export const addNote = (content: string, projectId?: number) => {
  db.run('INSERT INTO notes (content, project_id, created_at) VALUES (?, ?, ?)', [content, projectId || null, new Date().toISOString()]);
  saveToStorage();
};
export const updateNote = (id: number, content: string) => {
  db.run('UPDATE notes SET content = ? WHERE id = ?', [content, id]);
  saveToStorage();
};
export const deleteNote = (id: number) => {
  db.run('DELETE FROM notes WHERE id = ?', [id]);
  saveToStorage();
};

// Search
export const searchAll = (term: string) => {
  const t = `%${term}%`;
  return {
    apps: query('SELECT * FROM apps WHERE name LIKE ? OR category LIKE ?', [t, t]),
    projects: query('SELECT * FROM projects WHERE name LIKE ? OR description LIKE ?', [t, t]),
    tasks: query('SELECT * FROM tasks WHERE title LIKE ?', [t]),
    notes: query('SELECT * FROM notes WHERE content LIKE ?', [t])
  };
};

// Import/Export
export const exportDBURL = (): string | null => {
  if (!db) return null;
  const data = db.export();
  const blob = new Blob([data], { type: 'application/x-sqlite3' });
  return URL.createObjectURL(blob);
};

export const importDBFile = async (file: File): Promise<boolean> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async () => {
      if (reader.result instanceof ArrayBuffer) {
        try {
          const SQL = await window.initSqlJs({
            locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
          });
          const u8 = new Uint8Array(reader.result);
          // Try to open to validate
          const newDb = new SQL.Database(u8);
          // If successful, replace current instance
          db = newDb;
          saveToStorage();
          resolve(true);
        } catch (e) {
          console.error("Invalid DB file", e);
          resolve(false);
        }
      } else {
        resolve(false);
      }
    };
    reader.onerror = () => resolve(false);
    reader.readAsArrayBuffer(file);
  });
};

export const resetDB = async () => {
  db = null;
  localStorage.removeItem(DB_STORAGE_KEY);
  await initDB();
};