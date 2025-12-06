const Joi = require('joi');

const todoSchema = Joi.object({
  title: Joi.string()
    .min(3)
    .max(100)
    .required()
    .messages({
      'string.min': 'Task title must be at least 3 characters',
      'string.max': 'Task title cannot exceed 100 characters',
      'string.empty': 'Task title is required'
    }),
  
  description: Joi.string()
    .max(500)
    .allow('')
    .optional(),
  
  status: Joi.string()
    .valid('pending', 'in-progress', 'completed')
    .default('pending'),
  
  priority: Joi.string()
    .valid('low', 'medium', 'high')
    .default('medium'),
  
  dueDate: Joi.date()
    .greater('now')
    .optional()
});

const validateTodo = (req, res, next) => {
  const { error, value } = todoSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    return res.status(400).json({
      success: false,
      errors: error.details.map(err => ({
        field: err.path[0],
        message: err.message
      }))
    });
  }

  req.validatedData = value;
  next();
};

const validateId = (req, res, next) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format'
    });
  }
  
  req.params.id = id;
  next();
};

module.exports = {
  validateTodo,
  validateId
};