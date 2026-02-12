const express = require('express');
const router = express.Router();
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, createTask);
router.route('/:projectId').get(protect, getTasks); // Get tasks by project ID
router.route('/:id').put(protect, updateTask).delete(protect, deleteTask); // Update/Delete by Task ID

module.exports = router;
