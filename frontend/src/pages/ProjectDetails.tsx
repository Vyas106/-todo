import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { FiPlus, FiArrowLeft, FiX, FiCheckCircle, FiClock, FiLoader } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import DraggableTask from '../components/DraggableTask';
import DroppableColumn from '../components/DroppableColumn';
import Pagination from '../components/Pagination';

interface Task {
    _id: string;
    description: string;
    status: 'Todo' | 'In Progress' | 'Done';
    project: string;
    createdAt: string;
}

interface Project {
    _id: string;
    name: string;
    description: string;
}

const statusConfig: Record<string, any> = {
    'Todo': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: <FiClock className="text-amber-500" />, label: 'Todo' },
    'In Progress': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: <FiLoader className="text-blue-500" />, label: 'In Progress' },
    'Done': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: <FiCheckCircle className="text-emerald-500" />, label: 'Done' },
};

const ProjectDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState<Project | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [formData, setFormData] = useState({ description: '', status: 'Todo' });

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    const fetchProject = async () => {
        try {
            const res = await api.get(`/projects`);
            const projectsList = Array.isArray(res.data) ? res.data : res.data.projects;
            const proj = projectsList.find((p: Project) => p._id === id);
            setProject(proj || null);
        } catch (err) {
            toast.error('Failed to fetch project');
        }
    };

    const fetchTasks = async (pageNum = page) => {
        try {
            setLoading(true);
            const res = await api.get(`/tasks/${id}?page=${pageNum}&limit=10`);
            setTasks(res.data.tasks);
            setPage(res.data.page);
            setPages(res.data.pages);
            setTotal(res.data.total);
        } catch (err) {
            toast.error('Failed to fetch tasks');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProject();
        fetchTasks(page);
    }, [id, page]);

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;

        const taskId = active.id as string;
        const newStatus = over.id as string;
        const task = tasks.find(t => t._id === taskId);

        if (task && task.status !== newStatus) {
            await handleStatusChange(taskId, newStatus);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.description) {
            toast.error('Please add a description');
            return;
        }
        try {
            if (editingTask) {
                await api.put(`/tasks/${editingTask._id}`, { description: formData.description, status: formData.status });
                toast.success('Task updated!');
            } else {
                await api.post('/tasks', { description: formData.description, projectId: id, status: formData.status });
                toast.success('Task created!');
            }
            setFormData({ description: '', status: 'Todo' });
            setShowModal(false);
            setEditingTask(null);
            fetchTasks(page);
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Operation failed');
        }
    };

    const handleStatusChange = async (taskId: string, newStatus: string) => {
        try {
            await api.put(`/tasks/${taskId}`, { status: newStatus });
            toast.success('Status updated!');
            fetchTasks(page);
        } catch (err) {
            toast.error('Failed to update status');
        }
    };

    const handleDelete = async (taskId: string) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            await api.delete(`/tasks/${taskId}`);
            toast.success('Task deleted!');
            fetchTasks(page);
        } catch (err) {
            toast.error('Failed to delete task');
        }
    };

    const openEdit = (task: Task) => {
        setEditingTask(task);
        setFormData({ description: task.description, status: task.status as any });
        setShowModal(true);
    };

    const openCreate = () => {
        setEditingTask(null);
        setFormData({ description: '', status: 'Todo' });
        setShowModal(true);
    };

    const columns: ('Todo' | 'In Progress' | 'Done')[] = ['Todo', 'In Progress', 'Done'];

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <Navbar />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/')}
                            className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                        >
                            <FiArrowLeft />
                        </button>
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold text-gray-900">{project?.name || 'Loading...'}</h1>
                            <p className="text-gray-500 text-sm mt-0.5">{project?.description}</p>
                        </div>
                    </div>
                    <button
                        onClick={openCreate}
                        className="ml-auto flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors cursor-pointer w-full md:w-auto justify-center"
                    >
                        <FiPlus /> Add Task
                    </button>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
                    </div>
                ) : (
                    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
                            {columns.map((col) => {
                                const config = statusConfig[col];
                                const colTasks = tasks.filter((t) => t.status === col);
                                return (
                                    <DroppableColumn key={col} id={col} config={config} count={colTasks.length}>
                                        {colTasks.map((task) => (
                                            <DraggableTask
                                                key={task._id}
                                                task={task}
                                                openEdit={openEdit}
                                                handleDelete={handleDelete}
                                                handleStatusChange={handleStatusChange}
                                            />
                                        ))}
                                        {colTasks.length === 0 && (
                                            <div className="text-center py-10 text-gray-400 text-sm border border-dashed border-gray-200 rounded-xl bg-white/50">
                                                No tasks
                                            </div>
                                        )}
                                    </DroppableColumn>
                                );
                            })}
                        </div>
                    </DndContext>
                )}

                {!loading && (
                    <div className="mt-12 flex flex-col items-center border-t border-gray-200 pt-8">
                        <Pagination page={page} pages={pages} onPageChange={(p) => setPage(p)} />
                        <p className="text-gray-400 text-xs mt-4">Showing {tasks.length} of {total} tasks in this project</p>
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md shadow-xl">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-lg font-bold text-gray-900">
                                {editingTask ? 'Edit Task' : 'New Task'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer p-1 rounded-md hover:bg-gray-100">
                                <FiX />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                                    rows={3}
                                    placeholder="Describe the task..."
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                    className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                >
                                    <option value="Todo">Todo</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Done">Done</option>
                                </select>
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
                                    {editingTask ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectDetails;
