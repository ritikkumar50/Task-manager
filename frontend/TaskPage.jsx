import React, { useState, useEffect } from 'react';
import { Check, Trash2, Plus, Moon, Sun } from 'lucide-react';
import TaskModal from './src/TaskModal';

const TaskPage = ({ theme, toggleTheme }) => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);

  const API_URL = 'http://localhost:5000';

  // Fetch tasks from backend
  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      setError('');
      const response = await fetch(`${API_URL}/tasks`);
      if (!response.ok) throw new Error('Failed to fetch tasks');
      const data = await response.json();
      setTasks(data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  };

  // Load tasks when component mounts
  useEffect(() => {
    fetchTasks();
  }, []);

  // Add new task
  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, description }),
      });

      if (!response.ok) throw new Error('Failed to add task');
      setTitle('');
      setDescription('');
      await fetchTasks();
    } catch (err) {
      console.error('Error adding task:', err);
      setError('Failed to add task');
    }
  };

  // Update task details
  const updateTask = async (taskId, updates) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) throw new Error('Failed to update task');
      await fetchTasks();

      // Update selected task in modal if it's open
      if (selectedTask && selectedTask.id === taskId) {
        const updatedTask = await response.json();
        setSelectedTask(updatedTask);
      }
    } catch (err) {
      console.error('Error updating task:', err);
      setError('Failed to update task');
    }
  };

  // Toggle task completion status
  const toggleTaskStatus = async (taskId, currentStatus) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: !currentStatus }),
      });

      if (!response.ok) throw new Error('Failed to update task');
      await fetchTasks();

      // Update selected task in modal if it's open
      if (selectedTask && selectedTask.id === taskId) {
        setSelectedTask(prev => ({ ...prev, completed: !currentStatus }));
      }
    } catch (err) {
      console.error('Error updating task:', err);
      setError('Failed to update task');
    }
  };

  // Delete task
  const deleteTask = async (taskId) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete task');
      await fetchTasks();
      setSelectedTask(null); // Close modal if open
    } catch (err) {
      console.error('Error deleting task:', err);
      setError('Failed to delete task');
    }
  };

  const deleteTaskFromList = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    deleteTask(taskId);
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl relative z-10 animate-fade-in">
        {/* Main Task Card */}
        <div className="bg-white/80 dark:bg-gray-900/60 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 border border-white/20 dark:border-blue-500/30 dark:shadow-[0_0_30px_rgba(37,99,235,0.15)]">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600/90 to-indigo-600/90 p-8 text-white backdrop-blur-sm flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold mb-2 tracking-tight">Task Manager</h1>
              <p className="text-blue-100 text-lg font-light">Organize your work and boost productivity</p>
            </div>
            <button
              onClick={toggleTheme}
              className="p-3 bg-white/20 hover:bg-white/30 rounded-full backdrop-blur-md transition-all duration-300 hover:scale-110 active:scale-95 shadow-lg border border-white/30"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="text-yellow-300 w-6 h-6" />
              ) : (
                <Moon className="text-blue-100 w-6 h-6" />
              )}
            </button>
          </div>

          {/* Task Form */}
          <div className="p-8 border-b border-gray-200 dark:border-gray-700">
            <form onSubmit={addTask} className="space-y-4">
              <div>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What needs to be done?"
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all text-gray-800 dark:text-white dark:bg-gray-700 font-medium placeholder-gray-400 dark:placeholder-gray-500"
                  required
                />
              </div>
              <div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add details (optional)"
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all resize-none text-gray-700 dark:text-gray-200 dark:bg-gray-700 placeholder-gray-400 dark:placeholder-gray-500"
                  rows="3"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:shadow-lg hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                Add Task
              </button>
            </form>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 mx-8 mt-4 rounded">
              <p className="text-red-700 dark:text-red-400 font-medium">{error}</p>
            </div>
          )}

          {/* Task List */}
          <div className="p-8">
            {tasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-300 dark:text-gray-600 mb-4">
                  <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400 mb-2">No tasks yet</h3>
                <p className="text-gray-500 dark:text-gray-500">Add your first task to get started!</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className={`flex items-start gap-4 p-4 rounded-lg border-2 transition-all cursor-pointer ${task.completed
                      ? 'bg-gray-50 dark:bg-gray-700/50 border-gray-200 dark:border-gray-700'
                      : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-md'
                      }`}
                  >
                    {/* Toggle Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTaskStatus(task.id, task.completed);
                      }}
                      className={`flex-shrink-0 mt-1 h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all ${task.completed
                        ? 'bg-green-500 border-green-500 hover:bg-green-600'
                        : 'border-gray-300 dark:border-gray-500 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-gray-600'
                        }`}
                      aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
                    >
                      {task.completed && <Check size={16} className="text-white" />}
                    </button>

                    {/* Task Content */}
                    <div className="flex-1 min-w-0">
                      <h3
                        className={`text-lg font-semibold break-words ${task.completed
                          ? 'line-through text-gray-400 dark:text-gray-500'
                          : 'text-gray-800 dark:text-white'
                          }`}
                      >
                        {task.title}
                      </h3>
                      {task.description && (
                        <p
                          className={`mt-2 text-sm break-words ${task.completed
                            ? 'text-gray-300 dark:text-gray-600'
                            : 'text-gray-600 dark:text-gray-300'
                            }`}
                        >
                          {task.description}
                        </p>
                      )}
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTaskFromList(task.id);
                      }}
                      className="flex-shrink-0 text-red-500 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg transition-all"
                      aria-label="Delete task"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Stats */}
          {tasks.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-700/50 px-8 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-between text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">Total: {tasks.length}</span>
              <span className="font-medium">Completed: {tasks.filter(t => t.completed).length}</span>
            </div>
          )}
        </div>
      </div>

      {/* Task Details Modal */}
      <TaskModal
        task={selectedTask}
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        onUpdate={updateTask}
        onDelete={deleteTask}
        onToggle={toggleTaskStatus}
      />
    </div>
  );
};

export default TaskPage;
