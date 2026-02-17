import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Edit2, Calendar } from 'lucide-react';
import { getNotes, addNote, updateNote, deleteNote } from '../services/db';
import { Note } from '../types';
import Modal from '../components/ui/Modal';

const NotesPage: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [noteContent, setNoteContent] = useState('');

  useEffect(() => {
    refreshNotes();
  }, []);

  const refreshNotes = () => {
    setNotes(getNotes());
  };

  const filteredNotes = notes.filter(n => 
    n.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;

    if (editingNote) {
      updateNote(editingNote.id, noteContent);
    } else {
      addNote(noteContent);
    }

    setNoteContent('');
    setEditingNote(null);
    setIsModalOpen(false);
    refreshNotes();
  };

  const openEdit = (note: Note) => {
    setEditingNote(note);
    setNoteContent(note.content);
    setIsModalOpen(true);
  };

  const openCreate = () => {
    setEditingNote(null);
    setNoteContent('');
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this note?')) {
      deleteNote(id);
      refreshNotes();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Notes</h1>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search notes..." 
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={openCreate}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">New Note</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredNotes.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-slate-400">
            <p>No notes found.</p>
          </div>
        ) : (
          filteredNotes.map(note => (
            <div key={note.id} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col hover:shadow-md transition-shadow group h-64">
              <div className="flex-1 overflow-y-auto mb-3 pr-1 custom-scrollbar">
                <p className="text-slate-700 dark:text-slate-200 whitespace-pre-wrap">{note.content}</p>
              </div>
              <div className="pt-3 border-t border-gray-100 dark:border-slate-700 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(note.created_at).toLocaleDateString()}
                </span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(note)} className="hover:text-blue-500">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(note.id)} className="hover:text-red-500">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingNote ? "Edit Note" : "New Note"}
      >
        <form onSubmit={handleSaveNote} className="space-y-4">
          <textarea 
            className="w-full h-48 px-3 py-2 border rounded-lg dark:bg-slate-700 dark:border-slate-600 dark:text-white resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder="Write your thoughts here..."
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            required
          />
          <div className="flex justify-end gap-3">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Save Note
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default NotesPage;