import React, { useState } from 'react';
import { 
  Check, 
  Trash2, 
  Calendar, 
  Clock, 
  AlertCircle, 
  Edit3, 
  X, 
  Save, 
  Flag 
} from 'lucide-react';

export default function TaskItem({ task, onToggle, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority || 'medium');
  const [dueDate, setDueDate] = useState(
    task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : ''
  );
  const [loading, setLoading] = useState(false);

  // Check if task is overdue
  const isOverdue = React.useMemo(() => {
    if (!task.due_date || task.completed) return false;
    const due = new Date(task.due_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  }, [task.due_date, task.completed]);

  const handleToggle = async () => {
    try {
      setLoading(true);
      await onToggle(task.id, !task.completed);
    } catch (err) {
      console.error("Failed to toggle task:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!title.trim() || loading) return;

    try {
      setLoading(true);
      await onUpdate(task.id, {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        due_date: dueDate ? new Date(dueDate).toISOString() : null
      });
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update task:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (loading) return;
    try {
      setLoading(true);
      await onDelete(task.id);
    } catch (err) {
      console.error("Failed to delete task:", err);
      setLoading(false);
    }
  };

  const priorityColors = {
    low: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50',
    medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400 border-amber-200 dark:border-amber-900/50',
    high: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400 border-rose-200 dark:border-rose-900/50',
  };

  if (isEditing) {
    return (
      <li className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-indigo-500 shadow-md p-4 transition-all">
        <form onSubmit={handleSaveEdit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="2"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5">
              <Flag className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="low" className="bg-white dark:bg-slate-900">Low</option>
                <option value="medium" className="bg-white dark:bg-slate-900">Medium</option>
                <option value="high" className="bg-white dark:bg-slate-900">High</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setTitle(task.title);
                setDescription(task.description || '');
                setPriority(task.priority || 'medium');
                setDueDate(task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : '');
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={loading || !title.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-500/20 transition-all disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all p-4 sm:p-4.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${task.completed ? 'opacity-75 bg-slate-50/50 dark:bg-slate-900/40' : ''}`}>
      
      {/* Left section: Checkbox, Title, Description, Badges */}
      <div className="flex items-start gap-3.5 w-full sm:w-auto flex-1 min-w-0">
        
        {/* Custom Checkbox */}
        <button
          type="button"
          onClick={handleToggle}
          disabled={loading}
          aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
          className={`mt-1 sm:mt-0.5 flex-shrink-0 w-6 h-6 rounded-xl border-2 flex items-center justify-center transition-all ${
            task.completed
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm shadow-emerald-500/20'
              : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500 dark:hover:border-indigo-400 bg-white dark:bg-slate-800'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className={`text-sm sm:text-base font-semibold tracking-tight text-slate-900 dark:text-white break-words ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
              {task.title}
            </h3>

            {/* Priority Badge */}
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider border ${priorityColors[task.priority] || priorityColors.medium}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
              {task.priority || 'medium'}
            </span>

            {/* Overdue Badge */}
            {isOverdue && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-300 dark:border-rose-900 animate-pulse">
                <AlertCircle className="w-3 h-3" />
                Overdue
              </span>
            )}
          </div>

          {task.description && (
            <p className={`text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 break-words ${task.completed ? 'line-through opacity-75' : ''}`}>
              {task.description}
            </p>
          )}

          {/* Due date footer */}
          {task.due_date && (
            <div className="flex items-center gap-1.5 mt-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Due: {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          )}
        </div>

      </div>

      {/* Right section: Action Buttons */}
      <div className="flex items-center gap-1.5 self-end sm:self-center pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800 w-full sm:w-auto justify-end">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          disabled={loading}
          title="Edit task"
          className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Edit3 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          title="Delete task"
          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

    </li>
  );
}
