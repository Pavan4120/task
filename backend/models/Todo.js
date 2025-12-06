const sql = require('mssql');
const db = require('../config/database');
const logger = require('../utils/logger');

class Todo {
  static async findAll(page = 1, limit = 10, filters = {}) {
    try {
      const offset = (page - 1) * limit;
      
      let whereClause = '';
      const params = [];
      let paramIndex = 0;

      if (filters.status) {
        whereClause += ` WHERE status = @param${paramIndex}`;
        params.push({ type: sql.NVarChar, value: filters.status });
        paramIndex++;
      }

      if (filters.priority) {
        whereClause += whereClause ? ' AND' : ' WHERE';
        whereClause += ` priority = @param${paramIndex}`;
        params.push({ type: sql.NVarChar, value: filters.priority });
        paramIndex++;
      }

      if (filters.search) {
        whereClause += whereClause ? ' AND' : ' WHERE';
        whereClause += ` (title LIKE @param${paramIndex} OR description LIKE @param${paramIndex})`;
        params.push({ type: sql.NVarChar, value: `%${filters.search}%` });
        paramIndex++;
      }

      const query = `
        SELECT 
          id, 
          title, 
          description, 
          status, 
          priority,
          due_date as dueDate,
          created_at as createdAt,
          updated_at as updatedAt
        FROM todos
        ${whereClause}
        ORDER BY 
          CASE priority 
            WHEN 'high' THEN 1
            WHEN 'medium' THEN 2
            WHEN 'low' THEN 3
          END,
          created_at DESC
        OFFSET @param${paramIndex} ROWS
        FETCH NEXT @param${paramIndex + 1} ROWS ONLY
      `;
      
      params.push({ type: sql.Int, value: offset });
      params.push({ type: sql.Int, value: limit });

      const todos = await db.query(query, params);

      const countQuery = `SELECT COUNT(*) as total FROM todos ${whereClause}`;
      const countResult = await db.query(countQuery, params.slice(0, -2));
      const total = countResult[0].total;

      return {
        todos,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      logger.error('Error fetching todos:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const query = `
        SELECT 
          id, 
          title, 
          description, 
          status, 
          priority,
          due_date as dueDate,
          created_at as createdAt,
          updated_at as updatedAt
        FROM todos 
        WHERE id = @param0
      `;
      
      const result = await db.query(query, [
        { type: sql.Int, value: id }
      ]);

      return result[0] || null;
    } catch (error) {
      logger.error(`Error finding todo ${id}:`, error);
      throw error;
    }
  }

  static async create(todoData) {
    try {
      const query = `
        INSERT INTO todos (
          title, 
          description, 
          status, 
          priority, 
          due_date
        ) 
        OUTPUT INSERTED.*
        VALUES (
          @param0, 
          @param1, 
          @param2, 
          @param3, 
          @param4
        )
      `;
      
      const result = await db.query(query, [
        { type: sql.NVarChar, value: todoData.title },
        { type: sql.NVarChar, value: todoData.description || null },
        { type: sql.NVarChar, value: todoData.status || 'pending' },
        { type: sql.NVarChar, value: todoData.priority || 'medium' },
        { type: sql.DateTime, value: todoData.dueDate || null }
      ]);

      return result[0];
    } catch (error) {
      logger.error('Error creating todo:', error);
      throw error;
    }
  }

  static async update(id, todoData) {
    try {
      const updates = [];
      const params = [];
      let paramIndex = 0;

      if (todoData.title !== undefined) {
        updates.push(`title = @param${paramIndex}`);
        params.push({ type: sql.NVarChar, value: todoData.title });
        paramIndex++;
      }

      if (todoData.description !== undefined) {
        updates.push(`description = @param${paramIndex}`);
        params.push({ type: sql.NVarChar, value: todoData.description });
        paramIndex++;
      }

      if (todoData.status !== undefined) {
        updates.push(`status = @param${paramIndex}`);
        params.push({ type: sql.NVarChar, value: todoData.status });
        paramIndex++;
      }

      if (todoData.priority !== undefined) {
        updates.push(`priority = @param${paramIndex}`);
        params.push({ type: sql.NVarChar, value: todoData.priority });
        paramIndex++;
      }

      if (todoData.dueDate !== undefined) {
        updates.push(`due_date = @param${paramIndex}`);
        params.push({ type: sql.DateTime, value: todoData.dueDate });
        paramIndex++;
      }

      if (updates.length === 0) {
        return this.findById(id);
      }

      updates.push(`updated_at = GETDATE()`);

      params.push({ type: sql.Int, value: id });

      const query = `
        UPDATE todos 
        SET ${updates.join(', ')}
        OUTPUT INSERTED.*
        WHERE id = @param${paramIndex}
      `;

      const result = await db.query(query, params);
      return result[0] || null;
    } catch (error) {
      logger.error(`Error updating todo ${id}:`, error);
      throw error;
    }
  }

  static async delete(id) {
    try {
      const query = `
        DELETE FROM todos 
        WHERE id = @param0;
        SELECT @@ROWCOUNT as rowsAffected;
      `;
      
      const result = await db.query(query, [
        { type: sql.Int, value: id }
      ]);

      // Return true if rows were affected
      return result[0].rowsAffected > 0;
    } catch (error) {
      logger.error(`Error deleting todo ${id}:`, error);
      throw error;
    }
  }

  static async getStats() {
    try {
      const query = `
        SELECT 
          status,
          COUNT(*) as count
        FROM todos
        GROUP BY status
      `;
      
      const stats = await db.query(query);

      const totalQuery = `SELECT COUNT(*) as total FROM todos`;
      const totalResult = await db.query(totalQuery);
      const total = totalResult[0].total;

      const today = new Date().toISOString().split('T')[0];
      const todayQuery = `
        SELECT COUNT(*) as today 
        FROM todos 
        WHERE CAST(created_at AS DATE) = @param0
      `;
      
      const todayResult = await db.query(todayQuery, [
        { type: sql.Date, value: today }
      ]);

      return {
        total,
        today: todayResult[0].today,
        byStatus: stats.reduce((acc, stat) => {
          acc[stat.status] = stat.count;
          return acc;
        }, {})
      };
    } catch (error) {
      logger.error('Error getting stats:', error);
      throw error;
    }
  }
}

module.exports = Todo;
