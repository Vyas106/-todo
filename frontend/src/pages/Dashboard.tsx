import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { FiPlus, FiEdit2, FiTrash2, FiFolder, FiClock, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import Pagination from '../components/Pagination';

interface Project {
    _id: string;
    name: string;
    description: string;
    user: string;
    createdAt: string;
}

const Dashboard = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [formData, setFormData] = useState({ name: '', description: '' });

    const fetchProjects = async (pageNum = page) => {
        try {
            setLoading(true);
            const res = await api.get(`/projects?page=${pageNum}&limit=6`);
            setProjects(res.data.projects || []);
            setPage(res.data.page);
            setPages(res.data.pages);
            setTotal(res.data.total);
        } catch (err) {
            toast.error('Failed to fetch projects');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects(page);
    }, [page]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.description) {
            toast.error('Please fill in all fields');
            return;
        }
        try {
            if (editingProject) {
                await api.put(`/projects/${editingProject._id}`, formData);
                toast.success('Project updated!');
            } else {
                await api.post('/projects', formData);
                toast.success('Project created!');
            }
            setFormData({ name: '', description: '' });
            setShowModal(false);
            setEditingProject(null);
            fetchProjects();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Delete this project?')) return;
        try {
            await api.delete(`/projects/${id}`);
            toast.success('Project deleted!');
            fetchProjects();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Delete failed');
        }
    };

    const openEdit = (project: Project) => {
        setEditingProject(project);
        setFormData({ name: project.name, description: project.description });
        setShowModal(true);
    };

    const openCreate = () => {
        setEditingProject(null);
        setFormData({ name: '', description: '' });
        setShowModal(true);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
                        <p className="text-gray-500 mt-1 text-sm">{total} project{total !== 1 ? 's' : ''} total</p>
                    </div>
                    <button
                        onClick={openCreate}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors cursor-pointer"
                    >
                        <FiPlus /> New Project
                    </button>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
                    </div>
                ) : projects.length === 0 ? (
                    <div className="text-center py-20">
                        <FiFolder className="mx-auto text-4xl text-gray-300 mb-4" />
                        <p className="text-gray-500 text-lg">No projects yet</p>
                        <p className="text-gray-400 text-sm mt-1">Create your first project to get started</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {projects.map((project) => (
                                <div
                                    key={project._id}
                                    className="bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-300 hover:shadow-sm transition-all group"
                                >
                                    <div className="flex items-start justify-between">
                                        <Link to={`/project/${project._id}`} className="flex-1">
                                            <h3 className="text-gray-900 font-semibold group-hover:text-blue-600 transition-colors text-lg">
                                                {project.name}
                                            </h3>
                                        </Link>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => openEdit(project)}
                                                className="p-1.5 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                                            >
                                                <FiEdit2 size={14} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(project._id)}
                                                className="p-1.5 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                                            >
                                                <FiTrash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-sm mt-2 line-clamp-2">{project.description}</p>
                                    <div className="flex items-center gap-1.5 text-gray-400 text-xs mt-4 pt-3 border-t border-gray-100">
                                        <FiClock size={12} />
                                        <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Pagination page={page} pages={pages} onPageChange={(p) => setPage(p)} />
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md shadow-xl">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-lg font-bold text-gray-900">
                                {editingProject ? 'Edit Project' : 'New Project'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                                <FiX />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                    placeholder="Project name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                                    rows={3}
                                    placeholder="What is this project about?"
                                />
                            </div>
                            <div className="flex gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors cursor-pointer"
                                >
                                    {editingProject ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
