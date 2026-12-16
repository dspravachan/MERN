
import React from "react";
import {
    DndContext,
    useDroppable,
    useDraggable
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

const columns = [
    { id: "todo", title: "To Do" },
    { id: "in_progress", title: "In Progress" },
    { id: "review", title: "Review" },
    { id: "done", title: "Done" }
];

// Individual draggable task card
function TaskCard({ task, isOwner, currentUserId }) {
    const assignedUserId =
        task.assignedTo?._id || task.assignedTo;

    const canMove =
        isOwner ||
        String(assignedUserId || "") === String(currentUserId || "");

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        isDragging
    } = useDraggable({
        id: task._id,
        disabled: !canMove
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        opacity: isDragging ? 0.5 : 1,
        background: "white",
        padding: "12px",
        marginBottom: "10px",
        borderRadius: "8px",
        border: "1px solid #ddd",
        cursor: canMove ? "grab" : "default"
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
        >
            <h4>{task.title}</h4>

            <p>{task.description}</p>

            <p>
                Priority: {task.priority}
            </p>

            <p>
                Assigned: {task.assignedTo?.name || "Unassigned"}
            </p>

            <p>
                Due: {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString()
                    : "Not set"}
            </p>
        </div>
    );
}

// Droppable Kanban column
function KanbanColumn({
    column,
    tasks,
    isOwner,
    currentUserId
}) {
    const { setNodeRef, isOver } = useDroppable({
        id: column.id
    });

    return (
        <div
            ref={setNodeRef}
            style={{
                flex: "1",
                minWidth: "220px",
                minHeight: "300px",
                padding: "12px",
                background: isOver ? "#e0e7ff" : "#f1f5f9",
                borderRadius: "8px"
            }}
        >
            <h3>{column.title}</h3>

            <p>{tasks.length} tasks</p>

            {tasks.map((task) => (
                <TaskCard
                    key={task._id}
                    task={task}
                    isOwner={isOwner}
                    currentUserId={currentUserId}
                />
            ))}
        </div>
    );
}

// Main Kanban Board
function KanbanBoard({
    tasks,
    onStatusChange,
    isOwner,
    currentUserId
}) {
    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (!over) return;

        const task = tasks.find(
            (item) => item._id === active.id
        );

        if (!task) return;

        const assignedUserId =
            task.assignedTo?._id || task.assignedTo;

        const canMove =
            isOwner ||
            String(assignedUserId || "") === String(currentUserId || "");

        if (!canMove) return;

        const newStatus = over.id;

        const validStatus = columns.some(
            (column) => column.id === newStatus
        );

        if (!validStatus || task.status === newStatus) return;

        onStatusChange(task._id, newStatus);
    };

    return (
        <div>
            <h2>Kanban Board</h2>

            <p>Drag tasks between columns to update their status.</p>

            <DndContext onDragEnd={handleDragEnd}>
                <div
                    style={{
                        display: "flex",
                        gap: "15px",
                        overflowX: "auto",
                        padding: "10px 0"
                    }}
                >
                    {columns.map((column) => (
                        <KanbanColumn
                            key={column.id}
                            column={column}
                            tasks={tasks.filter(
                                (task) => task.status === column.id
                            )}
                            isOwner={isOwner}
                            currentUserId={currentUserId}
                        />
                    ))}
                </div>
            </DndContext>
        </div>
    );
}

export default KanbanBoard;

