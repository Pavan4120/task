const Todo = require('../models/Todo');
const logger = require('../utils/logger');

class TodoController {
  static async getAll(req, res) {
    try {
      const { page = 1, limit = 10, status, priority, search } = req.query;
      
      const filters = {};
      if (status) filters.status = status;
      if (priority) filters.priority = priority;
      if (search) filters.search = search;

      const result = await Todo.findAll(page, limit, filters);

      res.json({
        success: true,
        data: result.todos,
        pagination: result.pagination
      });
    } catch (error) {
      logger.error('Error in getAll:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch todos',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  static async getById(req, res) {
    try {
      const todo = await Todo.findById(req.params.id);

      if (!todo) {
        return res.status(404).json({
          success: false,
          message: 'Todo not found'
        });
      }

      res.json({
        success: true,
        data: todo
      });
    } catch (error) {
      logger.error(`Error in getById ${req.params.id}:`, error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch todo'
      });
    }
  }

  static async create(req, res) {
    try {
      const todo = await Todo.create(req.validatedData);

      res.status(201).json({
        success: true,
        message: 'Todo created successfully',
        data: todo
      });
    } catch (error) {
      logger.error('Error in create:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create todo'
      });
    }
  }

  static async update(req, res) {
    try {
      const todo = await Todo.update(req.params.id, req.validatedData);

      if (!todo) {
        return res.status(404).json({
          success: false,
          message: 'Todo not found'
        });
      }

      res.json({
        success: true,
        message: 'Todo updated successfully',
        data: todo
      });
    } catch (error) {
      logger.error(`Error in update ${req.params.id}:`, error);
      res.status(500).json({
        success: false,
        message: 'Failed to update todo'
      });
    }
  }

  static async delete(req, res) {
    try {
      const deleted = await Todo.delete(req.params.id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Todo not found'
        });
      }

      res.json({
        success: true,
        message: 'Todo deleted successfully'
      });
    } catch (error) {
      logger.error(`Error in delete ${req.params.id}:`, error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete todo'
      });
    }
  }

  static async getStats(req, res) {
    try {
      const stats = await Todo.getStats();

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('Error in getStats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch stats'
      });
    }
  }
}

module.exports = TodoController;