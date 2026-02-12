const asyncHandler = require('express-async-handler');
const Task = require('../models/taskModel');
const Project = require('../models/projectModel');

// @desc    Get tasks for a project with pagination
// @route   GET /api/tasks/:projectId
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
    const pageSize = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    const filter = { project: req.params.projectId };
    const count = await Task.countDocuments(filter);
    const tasks = await Task.find(filter)
        .limit(pageSize)
        .skip(pageSize * (page - 1))
        .sort({ status: 1, createdAt: -1 }); // Sort by status then date

    res.status(200).json({
        tasks,
        page,
        pages: Math.ceil(count / pageSize),
        total: count
    });
});

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
    const { description, projectId, status } = req.body;

    if (!description || !projectId) {
        res.status(400);
        throw new Error('Please add a description and project ID');
    }

    const project = await Project.findById(projectId);
    if (!project) {
        res.status(400);
        throw new Error('Project not found');
    }

    const task = await Task.create({
        description,
        status: status || 'Todo',
        project: projectId,
        user: req.user.id
    });

    res.status(200).json(task);
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        res.status(400);
        throw new Error('Task not found');
    }

    // Role-based access: Admin can manage all, Owner can manage own
    // Check if task belongs to project where user is member or admin?
    // Minimally, owner or admin.
    if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
        res.status(401);
        throw new Error('User not authorized');
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    });

    res.status(200).json(updatedTask);
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        res.status(400);
        throw new Error('Task not found');
    }

    // Role-based access: Admin or Owner
    if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
        res.status(401);
        throw new Error('User not authorized');
    }

    await task.deleteOne();

    res.status(200).json({ id: req.params.id });
});

module.exports = {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
};
