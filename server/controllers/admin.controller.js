const apiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const { formatDbError } = require('../db/supabaseDb');

function parseRangeDays(range = '30d') {
  const clean = String(range || '30d').toLowerCase();
  if (clean === '7d' || clean === 'last 7 days' || clean === '7') return 7;
  if (clean === 'all' || clean === 'all time' || clean === '1y' || clean === '0') return 0;
  if (clean === '90d') return 90;
  return 30;
}

function formatCompactCount(num) {
  const n = Number(num) || 0;
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 10000) return `${(n / 1000).toFixed(1)}K`;
  return n.toLocaleString();
}

function formatRelativeTime(isoDate) {
  if (!isoDate) return '—';
  const diffSecs = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSecs < 60) return 'Just now';
  if (diffSecs < 3600) return `${Math.floor(diffSecs / 60)}m ago`;
  if (diffSecs < 86400) return `${Math.floor(diffSecs / 3600)}h ago`;
  return `${Math.floor(diffSecs / 86400)}d ago`;
}

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatUptime(seconds) {
  const s = Math.floor(seconds || 0);
  const days = Math.floor(s / 86400);
  const hrs = Math.floor((s % 86400) / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (days > 0) return `${days}d ${hrs}h`;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

class AdminController {
  /**
   * Real-time platform overview backed strictly by Supabase PostgreSQL aggregations.
   */
  async getOverview(req, res, next) {
    try {
      const days = parseRangeDays(req.query.range);
      const startedAt = Date.now();

      const { data: overview, error } = await req.supabase.rpc('admin_get_overview', {
        p_days: days,
      });

      if (error) {
        throw formatDbError('admin_get_overview', 'rpc', error);
      }

      const dbLatencyMs = Date.now() - startedAt;

      const totalUsers = Number(overview?.totalUsers ?? 0);
      const activeUsers = Number(overview?.activeUsers ?? 0);
      const totalTasks = Number(overview?.totalTasks ?? 0);
      const completedTasks = Number(overview?.completedTasks ?? 0);
      const activeSchedules = Number(overview?.activeSchedules ?? 0);
      const featureTotalEvents = Number(overview?.featureTotalEvents ?? 0);

      const featureBreakdownRaw = Array.isArray(overview?.featureBreakdown)
        ? overview.featureBreakdown
        : [];

      const featureLookup = {};
      featureBreakdownRaw.forEach((f) => {
        featureLookup[f.feature] = {
          count: Number(f.count || 0),
          percentage: Number(f.percentage || 0),
        };
      });

      const growthRaw = Array.isArray(overview?.userGrowth) ? overview.userGrowth : [];
      const userGrowth = growthRaw.map((g) => ({
        date: g.date,
        isoDate: g.isoDate,
        newUsers: Number(g.newUsers || 0),
        users: Number(g.users || 0),
      }));

      const recentUsers = (overview?.recentUsers || []).map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        initials: getInitials(u.name),
        role: u.role || 'student',
        status: u.status || 'active',
        createdAt: u.createdAt,
        joinedAt: formatRelativeTime(u.createdAt),
      }));

      const activityLogs = (overview?.activityLogs || []).map((l) => ({
        id: l.id,
        userId: l.userId,
        eventType: l.eventType,
        title: l.title,
        description: l.description || '',
        iconType: l.iconType || 'system',
        time: formatRelativeTime(l.createdAt),
        timestamp: l.createdAt,
      }));

      return apiResponse.success(
        res,
        {
          range: req.query.range || '30d',
          metrics: {
            totalUsers: {
              value: formatCompactCount(totalUsers),
              raw: totalUsers,
              subtitle: `${activeUsers} active accounts`,
            },
            totalTasks: {
              value: formatCompactCount(totalTasks),
              raw: totalTasks,
              subtitle: `${completedTasks} completed`,
            },
            activeSchedules: {
              value: formatCompactCount(activeSchedules),
              raw: activeSchedules,
              subtitle: 'Active today & upcoming',
            },
            systemHealth: {
              value: 'Operational',
              status: 'operational',
              latencyMs: dbLatencyMs,
              uptimeFormatted: formatUptime(process.uptime()),
              subtitle: `DB ${dbLatencyMs}ms · Up ${formatUptime(process.uptime())}`,
            },
          },
          userGrowth,
          featureTotalEvents,
          featureBreakdown: featureBreakdownRaw,
          topFeatures: {
            routine: featureLookup.routine?.percentage ?? 0,
            tasks: featureLookup.tasks?.percentage ?? 0,
            habits: featureLookup.habits?.percentage ?? 0,
            aiAssistant: featureLookup.ai_assistant?.percentage ?? 0,
            learning: featureLookup.learning?.percentage ?? 0,
          },
          recentUsers,
          activityLogs,
          systemStatus: {
            online: true,
            database: 'Supabase PostgreSQL',
            responseTimeMs: dbLatencyMs,
            lastChecked: new Date().toISOString(),
          },
          generatedAt: overview?.generatedAt || new Date().toISOString(),
        },
        'Admin dashboard overview retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Real registered users list from Supabase profiles + user_roles
   */
  async getUsers(req, res, next) {
    try {
      const { search = null, status = 'all', role = 'all' } = req.query;

      const { data, error } = await req.supabase.rpc('admin_get_users', {
        p_search: search || null,
        p_status: status || 'all',
        p_role: role || 'all',
      });

      if (error) {
        throw formatDbError('admin_get_users', 'rpc', error);
      }

      const users = (Array.isArray(data) ? data : []).map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        initials: getInitials(u.name),
        role: u.role || 'student',
        status: u.status || 'active',
        tasksCount: Number(u.tasksCount || 0),
        createdAt: u.createdAt,
        joinedAt: formatRelativeTime(u.createdAt),
        lastActiveAt: u.lastActiveAt,
      }));

      return apiResponse.success(
        res,
        {
          users,
          total: users.length,
        },
        'Registered users retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user account status (active / suspended) in Supabase profiles
   */
  async updateUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['active', 'suspended'].includes(status)) {
        throw ApiError.badRequest('Status must be either "active" or "suspended".');
      }

      const { data, error } = await req.supabase.rpc('admin_update_user_status', {
        p_target_user_id: id,
        p_status: status,
      });

      if (error) {
        throw formatDbError('admin_update_user_status', 'rpc', error);
      }

      return apiResponse.success(
        res,
        { user: data },
        `User status updated to ${status}`
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get real-time platform analytics & active user engagement from Supabase
   */
  async getAnalytics(req, res, next) {
    try {
      const days = parseRangeDays(req.query.range);

      const { data, error } = await req.supabase.rpc('admin_get_analytics', {
        p_days: days,
      });

      if (error) {
        throw formatDbError('admin_get_analytics', 'rpc', error);
      }

      return apiResponse.success(
        res,
        {
          range: req.query.range || '30d',
          dailyActiveUsers: Number(data?.dailyActiveUsers || 0),
          weeklyActiveUsers: Number(data?.weeklyActiveUsers || 0),
          completedTasks: Number(data?.completedTasks || 0),
          schedulesGenerated: Number(data?.schedulesGenerated || 0),
          activeHabitStreaks: Number(data?.activeHabitStreaks || 0),
          hourlyDistribution: Array.isArray(data?.hourlyDistribution) ? data.hourlyDistribution : [],
          generatedAt: data?.generatedAt || new Date().toISOString(),
        },
        'Admin platform analytics retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get real system activity logs from Supabase public.activity_logs
   */
  async getLogs(req, res, next) {
    try {
      const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));

      const { data, error } = await req.supabase
        .from('activity_logs')
        .select('id, user_id, event_type, title, description, icon_type, metadata, created_at')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        throw formatDbError('activity_logs', 'query', error);
      }

      const logs = (data || []).map((l) => ({
        id: l.id,
        userId: l.user_id,
        eventType: l.event_type,
        iconType: l.icon_type || 'system',
        title: l.title,
        description: l.description || '',
        time: formatRelativeTime(l.created_at),
        timestamp: l.created_at,
      }));

      return apiResponse.success(
        res,
        { logs, total: logs.length },
        'Activity logs retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get platform website management settings from public.system_settings
   */
  async getSettings(req, res, next) {
    try {
      const { data, error } = await req.supabase
        .from('system_settings')
        .select('*')
        .eq('id', 'global_settings')
        .maybeSingle();

      if (error) {
        throw formatDbError('system_settings', 'read', error);
      }

      const settings = {
        maintenanceMode: Boolean(data?.maintenance_mode),
        registrationOpen: data?.registration_open !== false,
        aiAssistantEnabled: data?.ai_assistant_enabled !== false,
        maxDailyTasksPerUser: Number(data?.max_daily_tasks_per_user || 50),
        backupSchedule: data?.backup_schedule || 'Daily at 02:00 AM',
        updatedAt: data?.updated_at || null,
      };

      return apiResponse.success(res, { settings }, 'System settings retrieved');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update platform website settings in public.system_settings
   */
  async updateSettings(req, res, next) {
    try {
      const updates = {
        id: 'global_settings',
        updated_by: req.user.id,
        updated_at: new Date().toISOString(),
      };

      if (req.body.maintenanceMode !== undefined) updates.maintenance_mode = Boolean(req.body.maintenanceMode);
      if (req.body.registrationOpen !== undefined) updates.registration_open = Boolean(req.body.registrationOpen);
      if (req.body.aiAssistantEnabled !== undefined) updates.ai_assistant_enabled = Boolean(req.body.aiAssistantEnabled);
      if (req.body.maxDailyTasksPerUser !== undefined) {
        updates.max_daily_tasks_per_user = Math.max(1, Number(req.body.maxDailyTasksPerUser) || 50);
      }
      if (req.body.backupSchedule !== undefined) updates.backup_schedule = String(req.body.backupSchedule);

      const { data, error } = await req.supabase
        .from('system_settings')
        .upsert(updates, { onConflict: 'id' })
        .select()
        .single();

      if (error) {
        throw formatDbError('system_settings', 'update', error);
      }

      await req.supabase.from('activity_logs').insert({
        user_id: req.user.id,
        event_type: 'admin_settings_updated',
        title: 'Platform configuration updated',
        description: `Administrator updated system settings (maintenance=${data.maintenance_mode}, signups=${data.registration_open})`,
        icon_type: 'system',
      });

      return apiResponse.success(
        res,
        {
          settings: {
            maintenanceMode: Boolean(data.maintenance_mode),
            registrationOpen: Boolean(data.registration_open),
            aiAssistantEnabled: Boolean(data.ai_assistant_enabled),
            maxDailyTasksPerUser: Number(data.max_daily_tasks_per_user),
            backupSchedule: data.backup_schedule,
            updatedAt: data.updated_at,
          },
        },
        'System settings updated successfully'
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AdminController();
