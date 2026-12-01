import React from 'react';
import { CheckCircle2, Clock, ListTodo, Moon, Sun } from 'lucide-react';

export default function SummaryHeader({ todos = [], darkMode, setDarkMode }) {
  const totalCount = todos.length;
  const completedCount = todos.filter(t => t.completed).length;
  const activeCount = totalCount - completedCount;

  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Title & Logo */}
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 dark:bg-indigo-500 p-2.5 rounded-xl text-white shadow-md shadow-indigo-500/20">
            <ListTodo className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              TaskFlow Pro
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Organize your tasks, elevate your productivity
            </p>
          </div>
        </div>

        {/* Live Counters & Theme Toggle */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          
          {/* Counters Pill */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 rounded-xl p-1.5 text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700/50">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 shadow-sm text-slate-700 dark:text-slate-200">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span>Total:</span>
              <span className="font-bold">{totalCount}</span>
            </div>
            
            <div className="flex items-center gap-1.5 px-3 py-1.5 text-amber-600 dark:text-amber-400">
              <Clock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Active:</span>
              <span className="font-bold">{activeCount}</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Done:</span>
              <span className="font-bold">{completedCount}</span>
            </div>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle Theme"
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700/50 shadow-sm"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
          </button>

        </div>

      </div>
    </header>
  );
}
