import { useDroppable } from '@dnd-kit/core';

interface DroppableColumnProps {
    id: string;
    children: React.ReactNode;
    config: any;
    count: number;
}

const DroppableColumn = ({ id, children, config, count }: DroppableColumnProps) => {
    const { setNodeRef, isOver } = useDroppable({
        id: id,
    });

    return (
        <div ref={setNodeRef} className="flex flex-col h-full">
            <div className={`flex items-center gap-2 px-4 py-2.5 rounded-lg mb-3 border transition-colors ${isOver ? 'bg-blue-100 border-blue-400' : `${config.bg} ${config.border}`}`}>
                {config.icon}
                <span className={`font-medium text-sm ${config.text}`}>{config.label}</span>
                <span className={`ml-auto text-xs ${config.text} opacity-60`}>{count}</span>
            </div>
            <div className={`space-y-2.5 flex-1 min-h-[200px] rounded-xl transition-colors pb-10 ${isOver ? 'bg-blue-50/50 outline-2 outline-dashed outline-blue-200' : ''}`}>
                {children}
            </div>
        </div>
    );
};

export default DroppableColumn;
