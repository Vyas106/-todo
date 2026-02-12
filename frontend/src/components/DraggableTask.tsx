import { useDraggable } from '@dnd-kit/core';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

interface Task {
    _id: string;
    description: string;
    status: 'Todo' | 'In Progress' | 'Done';
}

interface DraggableTaskProps {
    task: Task;
    openEdit: (task: any) => void;
    handleDelete: (id: string) => void;
    handleStatusChange: (id: string, status: string) => void;
}

const DraggableTask = ({ task, openEdit, handleDelete, handleStatusChange }: DraggableTaskProps) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: task._id,
        data: { task }
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: isDragging ? 100 : undefined,
    } : undefined;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={`bg-white border border-gray-200 rounded-lg p-4 hover:border-gray-300 hover:shadow-sm transition-all group touch-none ${isDragging ? 'opacity-50 ring-2 ring-blue-500 shadow-lg' : ''}`}
        >
            <p className="text-gray-800 text-sm">{task.description}</p>
            <div className="flex items-center justify-between mt-3" onPointerDown={e => e.stopPropagation()}>
                <select
                    value={task.status}
                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    className="text-xs bg-gray-50 border border-gray-200 text-gray-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                </select>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => openEdit(task)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 transition cursor-pointer"
                    >
                        <FiEdit2 size={13} />
                    </button>
                    <button
                        onClick={() => handleDelete(task._id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 transition cursor-pointer"
                    >
                        <FiTrash2 size={13} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DraggableTask;
