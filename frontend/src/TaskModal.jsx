import React, { useState, useEffect } from 'react';
import { X, Check, Trash2, Save, Edit2, AlertCircle } from 'lucide-react';

const TaskModal = ({ task, isOpen, onClose, onUpdate, onDelete, onToggle }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');

    // Reset state when task changes or modal opens
    useEffect(() => {
        if (task) {
            setEditTitle(task.title);
            setEditDescription(task.description || '');
            setIsEditing(false);
        }
    }, [task, isOpen]);

    if (!isOpen || !task) return null;

    const handleSave = () => {
        if (!editTitle.trim()) return;
        onUpdate(task.id, {
            title: editTitle,
            description: editDescription
        });
        setIsEditing(false);
    };

    const handleToggle = () => {
        onToggle(task.id, task.completed);
    };

    const handleDelete = () => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            onDelete(task.id);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div
                className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-scale-in border border-gray-100 dark:border-gray-700"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        {isEditing ? 'Edit Task' : 'Task Details'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    {isEditing ? (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                                <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all"
                                    placeholder="Task title"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                                <textarea
                                    value={editDescription}
                                    onChange={(e) => setEditDescription(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white transition-all resize-none"
                                    rows="4"
                                    placeholder="Task description"
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <button
                                    onClick={handleToggle}
                                    className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${task.completed
                                            ? 'bg-green-500 border-green-500'
                                            : 'border-gray-300 dark:border-gray-500 hover:border-blue-500'
                                        }`}
                                >
                                    {task.completed && <Check size={14} className="text-white" />}
                                </button>
                                <div>
                                    <h3 className={`text-xl font-semibold ${task.completed ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-800 dark:text-white'}`}>
                                        {task.title}
                                    </h3>
                                    {task.description && (
                                        <p className={`mt-2 ${task.completed ? 'text-gray-400 dark:text-gray-600' : 'text-gray-600 dark:text-gray-300'}`}>
                                            {task.description}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="pt-4 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                <span className={`px-2.5 py-0.5 rounded-full ${task.completed ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                                    {task.completed ? 'Completed' : 'Pending'}
                                </span>
                                <span>•</span>
                                <span>ID: {task.id}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-6 bg-gray-50/50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-3">
                    {isEditing ? (
                        <>
                            <button
                                onClick={() => setIsEditing(false)}
                                className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2 font-medium"
                            >
                                <Save size={18} />
                                Save Changes
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex items-center gap-2 font-medium mr-auto"
                            >
                                <Trash2 size={18} />
                                Delete
                            </button>

                            <button
                                onClick={() => setIsEditing(true)}
                                className="px-4 py-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors flex items-center gap-2 font-medium"
                            >
                                <Edit2 size={18} />
                                Edit
                            </button>

                            <button
                                onClick={handleToggle}
                                className={`px-4 py-2 rounded-lg text-white shadow-lg transition-all flex items-center gap-2 font-medium ${task.completed
                                        ? 'bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/30'
                                        : 'bg-green-600 hover:bg-green-700 shadow-green-500/30'
                                    }`}
                            >
                                {task.completed ? <AlertCircle size={18} /> : <Check size={18} />}
                                {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TaskModal;
