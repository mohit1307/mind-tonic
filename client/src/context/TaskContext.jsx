import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import taskService from '../services/taskService';
import useAuth from '../hooks/useAuth';

const TaskContext = createContext(null);

const ZERO_STATS = {
  total: 0,
  completed: 0,
  inProgress: 0,
  pending: 0,
  overdue: 0,
  completionRate: 0,
  priorityDistribution: { high: 0, medium: 0, low: 0, urgent: 0 },
};

export function TaskProvider({ children }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(ZERO_STATS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const computeStatsFromList = (taskList) => {
    const total = taskList.length;
    let completed = 0;
    let inProgress = 0;
    let pending = 0;
    let overdue = 0;
    const now = new Date();
    const priorityMap = { high: 0, medium: 0, low: 0, urgent: 0 };

    taskList.forEach((t) => {
      if (t.status === 'completed') completed++;
      else if (t.status === 'in_progress') inProgress++;
      else pending++;

      if (t.status !== 'completed' && t.deadline && new Date(t.deadline) < now) {
        overdue++;
      }

      const p = t.priority === 'critical' ? 'urgent' : t.priority || 'medium';
      if (priorityMap[p] !== undefined) priorityMap[p]++;
    });

    return {
      total,
      completed,
      inProgress,
      pending,
      overdue,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      priorityDistribution: priorityMap,
    };
  };

  const fetchTasks = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setTasks([]);
      setStats(ZERO_STATS);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await taskService.getTasks({ limit: 100 });
      const backendTasks = res.data || res.tasks || [];
      setTasks(backendTasks);
      setStats(computeStatsFromList(backendTasks));
    } catch (err) {
      setError(err.message || 'Failed to load tasks from database.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    if (!authLoading) {
      fetchTasks();
    }
  }, [authLoading, fetchTasks]);

  useEffect(() => {
    const handleSync = () => {
      fetchTasks();
    };
    window.addEventListener('mindtonic:task-sync', handleSync);
    return () => window.removeEventListener('mindtonic:task-sync', handleSync);
  }, [fetchTasks]);

  const createTask = async (taskData) => {
    setError(null);
    const createdItem = await taskService.createTask(taskData);

    setTasks((prev) => {
      const updated = [
        createdItem,
        ...prev.filter((t) => (t.id || t._id) !== (createdItem.id || createdItem._id)),
      ];
      setStats(computeStatsFromList(updated));
      return updated;
    });

    window.dispatchEvent(
      new CustomEvent('mindtonic:task-sync', { detail: { action: 'create', task: createdItem } })
    );
    return createdItem;
  };

  const updateTask = async (taskId, updates) => {
    setError(null);
    const updatedItem = await taskService.updateTask(taskId, updates);

    setTasks((prev) => {
      const updated = prev.map((t) =>
        (t.id || t._id) === taskId ? { ...t, ...updatedItem } : t
      );
      setStats(computeStatsFromList(updated));
      return updated;
    });

    window.dispatchEvent(
      new CustomEvent('mindtonic:task-sync', { detail: { action: 'update', taskId } })
    );
    return updatedItem;
  };

  const toggleComplete = async (taskId) => {
    setError(null);
    const updatedItem = await taskService.toggleComplete(taskId);

    setTasks((prev) => {
      const updated = prev.map((t) =>
        (t.id || t._id) === taskId ? { ...t, ...updatedItem } : t
      );
      setStats(computeStatsFromList(updated));
      return updated;
    });

    window.dispatchEvent(
      new CustomEvent('mindtonic:task-sync', { detail: { action: 'toggle', taskId } })
    );
    return updatedItem;
  };

  const deleteTask = async (taskId) => {
    setError(null);
    await taskService.deleteTask(taskId);

    setTasks((prev) => {
      const updated = prev.filter((t) => (t.id || t._id) !== taskId);
      setStats(computeStatsFromList(updated));
      return updated;
    });

    window.dispatchEvent(
      new CustomEvent('mindtonic:task-sync', { detail: { action: 'delete', taskId } })
    );
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        stats,
        loading,
        error,
        createTask,
        updateTask,
        deleteTask,
        toggleComplete,
        refreshTasks: fetchTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
}
