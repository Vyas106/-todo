const asyncHandler = require('express-async-handler');
const Project = require('../models/projectModel');

// @desc    Get projects with pagination
// @route   GET /api/projects
// @access  Private
const getProjects = asyncHandler(async (req, res) => {
    const pageSize = Number(req.query.limit) || 6;
    const page = Number(req.query.page) || 1;

    const query = {};
    if (req.user.role !== 'admin') {
        query.user = req.user.id;
    }

    const count = await Project.countDocuments(query);
    const projects = await Project.find(query)
        .limit(pageSize)
        .skip(pageSize * (page - 1))
        .sort({ createdAt: -1 });

    res.status(200).json({
        projects,
        page,
        pages: Math.ceil(count / pageSize),
        total: count
    });
});

// @desc    Set project
// @route   POST /api/projects
// @access  Private
const setProject = asyncHandler(async (req, res) => {
    if (!req.body.name || !req.body.description) {
        res.status(400);
        throw new Error('Please add a name and description');
    }

    const project = await Project.create({
        name: req.body.name,
        description: req.body.description,
        user: req.user.id,
    });

    res.status(200).json(project);
});

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);

    if (!project) {
        res.status(400);
        throw new Error('Project not found');
    }

    // Role-based access: Admin can manage all, User can manage own
    if (project.user.toString() !== req.user.id && req.user.role !== 'admin') {
        res.status(401);
        throw new Error('User not authorized');
    }

    const updatedProject = await Project.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
    });

    res.status(200).json(updatedProject);
});

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);

    if (!project) {
        res.status(400);
        throw new Error('Project not found');
    }

    // Role-based access: Admin can manage all, User can manage own
    if (project.user.toString() !== req.user.id && req.user.role !== 'admin') {
        res.status(401);
        throw new Error('User not authorized');
    }

    await project.deleteOne();

    res.status(200).json({ id: req.params.id });
});

module.exports = {
    getProjects,
    setProject,
    updateProject,
    deleteProject,
};
