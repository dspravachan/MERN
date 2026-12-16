
import React, { useEffect, useState } from "react";
import API from "../../services/api";
import EditTask from "./EditTask";
import KanbanBoard from "./KanbanBoard";

function TaskList({
    project,
    refreshTrigger,
    onTaskChanged,
    isOwner
}) {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingTask, setEditingTask] = useState(null);
    const [view, setView] = useState("board");

    const fetchTasks = async () => {
        try {
            setLoading(true);

            const response = await API.get("/tasks", {
                params: { projectId: project._id }
            });

            setTasks(response.data.tasks || []);
            setError("");
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load tasks"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [project._id, refreshTrigger]);

    // Update task status
    const handleStatusChange = async (taskId, status) => {
        try {
            await API.patch(`/tasks/${taskId}/status`, { status });

            await fetchTasks();

            onTaskChanged();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update task status"
            );

            await fetchTasks();
        }
    };

    // Delete task - OWNER ONLY
    const handleDelete = async (taskId) => {
        if (!isOwner) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/tasks/${taskId}`);

            await fetchTasks();

            onTaskChanged();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete task"
            );
        }
    };

    if (loading) {
        return <p>Loading tasks...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (editingTask && isOwner) {
        return (
            <EditTask
                task={editingTask}
                project={project}
                onTaskUpdated={async () => {
                    setEditingTask(null);
                    await fetchTasks();
                    onTaskChanged();
                }}
                onCancel={() => setEditingTask(null)}
            />
        );
    }

    return (
        <div>
            <h3>Project Tasks</h3>

            <button
                onClick={() => setView("board")}
                disabled={view === "board"}
            >
                Kanban Board
            </button>

            <button
                onClick={() => setView("list")}
                disabled={view === "list"}
            >
                List View
            </button>

            {view === "board" && (
                <KanbanBoard
                    tasks={tasks}
                    onStatusChange={handleStatusChange}
                    isOwner={isOwner}
                    currentUserId={project.currentUserId}
                />
            )}

            {view === "list" && (
                tasks.length === 0 ? (
                    <p>No tasks found for this project.</p>
                ) : (
                    tasks.map((task) => {
                        const assignedUserId =
                            task.assignedTo?._id || task.assignedTo;

                        const canUpdateStatus =
                            isOwner ||
                            String(assignedUserId || "") ===
                            String(project.currentUserId || "");

                        return (
                            <div key={task._id}>
                                <h4>{task.title}</h4>

                                <p>{task.description}</p>

                                <p>
                                    Assigned To:{" "}
                                    {task.assignedTo?.name || "Unassigned"}
                                </p>

                                <p>Priority: {task.priority}</p>
                                <p>Status: {task.status}</p>

                                <p>
                                    Due Date:{" "}
                                    {task.dueDate
                                        ? new Date(task.dueDate).toLocaleDateString()
                                        : "Not set"}
                                </p>

                                {canUpdateStatus && (
                                    <>
                                        <label>Update Status: </label>

                                        <select
                                            value={task.status}
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    task._id,
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="todo">To Do</option>
                                            <option value="in_progress">In Progress</option>
                                            <option value="review">Review</option>
                                            <option value="done">Done</option>
                                        </select>
                                    </>
                                )}

                                {isOwner && (
                                    <>
                                        <button
                                            onClick={() => setEditingTask(task)}
                                        >
                                            Edit Task
                                        </button>

                                        <button
                                            onClick={() => handleDelete(task._id)}
                                        >
                                            Delete Task
                                        </button>
                                    </>
                                )}

                                <hr />
                            </div>
                        );
                    })
                )
            )}
        </div>
    );
}

export default TaskList;
