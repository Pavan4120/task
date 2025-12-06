const express = require('express');
const router = express.Router();
const TodoController = require('../controllers/todoController');
const { validateTodo, validateId } = require('../middleware/validation');

router.get('/', TodoController.getAll);
router.get('/stats', TodoController.getStats);
router.get('/:id', validateId, TodoController.getById);
router.post('/', validateTodo, TodoController.create);
router.put('/:id', validateId, validateTodo, TodoController.update);
router.patch('/:id', validateId, TodoController.update);
router.delete('/:id', validateId, TodoController.delete);

module.exports = router;