import React, { useState } from 'react';
import { Download, Upload, AlertTriangle, Database, Check } from 'lucide-react';
import { exportDBURL, importDBFile, resetDB } from '../services/db';

const SettingsPage: React.FC = () => {
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleExport = () => {
    const url = exportDBURL();
    if (url) {
      const a = document.createElement('a');
      a.href = url;
      a.download = `lexodash-backup-${new Date().toISOString().slice(0, 10)}.sqlite`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      if (confirm('This will overwrite your current data. Are you sure?')) {
        const success = await importDBFile(e.target.files[0]);
        if (success) {
          setImportStatus('success');
          setTimeout(() => window.location.reload(), 1500);
        } else {
          setImportStatus('error');
        }
      } else {
        e.target.value = ''; // Reset input
      }
    }
  };

  const handleReset = async () => {
    const phrase = "DELETE ALL DATA";
    const input = prompt(`To confirm, type "${phrase}" below. This cannot be undone.`);
    if (input === phrase) {
      await resetDB();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h1>

      {/* Data Management Section */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
              <Database size={24} />
            </div>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Data Management</h2>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            LexoDash stores all your data locally in your browser. Create backups regularly to ensure you don't lose your information.
          </p>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Export */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <div>
              <h3 className="font-medium text-slate-800 dark:text-white">Export Database</h3>
              <p className="text-sm text-slate-500 mt-1">Download a copy of your data as a .sqlite file.</p>
            </div>
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors text-slate-700 dark:text-slate-200 font-medium shadow-sm"
            >
              <Download size={18} />
              Export Data
            </button>
          </div>

          {/* Import */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <div>
              <h3 className="font-medium text-slate-800 dark:text-white">Import Database</h3>
              <p className="text-sm text-slate-500 mt-1">Restore from a previous backup file.</p>
            </div>
            <div className="relative">
              <input 
                type="file" 
                accept=".sqlite,.db"
                onChange={handleImport}
                className="hidden"
                id="db-upload"
              />
              <label 
                htmlFor="db-upload"
                className={`flex items-center gap-2 px-4 py-2 border rounded-lg cursor-pointer transition-colors shadow-sm font-medium ${
                  importStatus === 'success' 
                    ? 'bg-green-100 border-green-300 text-green-700'
                    : importStatus === 'error'
                    ? 'bg-red-100 border-red-300 text-red-700'
                    : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'
                }`}
              >
                {importStatus === 'success' ? <Check size={18} /> : <Upload size={18} />}
                {importStatus === 'success' ? 'Imported!' : 'Import Data'}
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-2 text-red-600 dark:text-red-400">
            <AlertTriangle size={24} />
            <h2 className="text-lg font-semibold">Danger Zone</h2>
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">
            Actions here cannot be undone. Please proceed with caution.
          </p>
          
          <button 
            onClick={handleReset}
            className="px-4 py-2 bg-white dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors font-medium text-sm"
          >
            Reset Application Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;