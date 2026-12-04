const { supabase, supabaseAdmin } = require('../config/supabase');
const { getRequestContext } = require('./requestContext');
const ApiError = require('../utils/apiError');

function formatDbError(table, action, error) {
  const code = error?.code || '';
  const msg = error?.message || 'Database error';

  if (code === 'PGRST205' || code === '42P01' || msg.includes('Could not find the table')) {
    return new ApiError(
      503,
      `Database table "${table}" is not initialized. Please run supabase_schema.sql in Supabase SQL Editor.`,
      'DB_SCHEMA_MISSING',
      { table, code }
    );
  }

  if (code === '42501' || msg.toLowerCase().includes('row-level security') || msg.toLowerCase().includes('forbidden')) {
    return ApiError.forbidden(`Access denied for ${action} on ${table}`);
  }

  if (code === '23505') {
    return ApiError.conflict(`Duplicate record in ${table}`);
  }

  return ApiError.badRequest(`Database error during ${action} on ${table}: ${msg}`, { code });
}

/**
 * Request-aware Supabase query wrapper.
 * Automatically executes queries using the authenticated user's JWT-scoped client
 * so PostgreSQL Row Level Security (RLS) enforces strict data isolation.
 */
class SupabaseDb {
  get client() {
    const ctx = getRequestContext();
    return ctx?.supabase || supabaseAdmin || supabase;
  }

  get adminClient() {
    return supabaseAdmin;
  }

  async findOne(table, filters = {}, options = {}) {
    let query = this.client.from(table).select(options.select || '*');
    for (const [col, val] of Object.entries(filters)) {
      if (val !== undefined && val !== null) {
        query = query.eq(col, val);
      }
    }
    const { data, error } = await query.maybeSingle();
    if (error) {
      throw formatDbError(table, 'read', error);
    }
    return data;
  }

  async findById(table, id, userId = null) {
    let query = this.client.from(table).select('*').eq('id', id);
    if (userId) {
      query = query.eq('user_id', userId);
    }
    const { data, error } = await query.maybeSingle();
    if (error) {
      throw formatDbError(table, 'read', error);
    }
    return data;
  }

  async findMany(table, filters = {}, options = {}) {
    let query = this.client
      .from(table)
      .select(options.select || '*', { count: options.count ? 'exact' : undefined });

    for (const [col, val] of Object.entries(filters)) {
      if (val !== undefined && val !== null) {
        query = query.eq(col, val);
      }
    }
    if (options.orderBy) {
      query = query.order(options.orderBy, { ascending: options.ascending ?? true });
    }
    if (options.limit) {
      query = query.limit(options.limit);
    }
    if (options.offset !== undefined && options.offset !== null) {
      const limit = options.limit || 10;
      query = query.range(options.offset, options.offset + limit - 1);
    }

    const { data, error, count } = await query;
    if (error) {
      throw formatDbError(table, 'query', error);
    }
    return { data: data || [], count };
  }

  async insert(table, records) {
    const isArray = Array.isArray(records);
    const { data, error } = await this.client.from(table).insert(records).select();
    if (error) {
      throw formatDbError(table, 'insert', error);
    }
    return isArray ? data : data?.[0];
  }

  async update(table, filters = {}, updates = {}) {
    const payload = { ...updates, updated_at: new Date().toISOString() };
    let query = this.client.from(table).update(payload);
    for (const [col, val] of Object.entries(filters)) {
      query = query.eq(col, val);
    }
    const { data, error } = await query.select();
    if (error) {
      throw formatDbError(table, 'update', error);
    }
    return data || [];
  }

  async delete(table, filters = {}) {
    let query = this.client.from(table).delete();
    for (const [col, val] of Object.entries(filters)) {
      query = query.eq(col, val);
    }
    const { data, error } = await query.select();
    if (error) {
      throw formatDbError(table, 'delete', error);
    }
    return data || [];
  }

  async upsert(table, record, onConflict = 'id') {
    const payload = { ...record, updated_at: new Date().toISOString() };
    const { data, error } = await this.client
      .from(table)
      .upsert(payload, { onConflict })
      .select();

    if (error) {
      throw formatDbError(table, 'upsert', error);
    }
    return Array.isArray(data) ? data[0] : data;
  }
}

const supabaseDb = new SupabaseDb();

module.exports = {
  SupabaseDb,
  supabaseDb,
  supabase,
  formatDbError,
};
