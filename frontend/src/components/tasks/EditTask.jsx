
import React, { useState } from "react";
import API from "../../services/api";

function EditTask({ task, project, onTaskUpdated, onCancel }) {
    const [title, setTitle] = useState(task.title);
    const [description, setDescription] = useState(
        task.description || ""
    );
    const [assignedTo, setAssignedTo] = useState(
        task.assignedTo?._id || task.assignedTo || ""
    );
    const [priority, setPriority] = useState(task.priority);
    const [dueDate, setDueDate] = useState(
        task.dueDate ? task.dueDate.slice(0, 10) : ""
    );
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate task title
        const trimmedTitle = title.trim();
        const trimmedDescription = description.trim();

        if (!trimmedTitle) {
            setMessage("Please enter a valid task title.");
            return;
        }

        // Validate due date
        if (dueDate) {
            const selectedDate = new Date(`${dueDate}T00:00:00`);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (selectedDate < today) {
                setMessage("Due date cannot be in the past.");
                return;
            }
        }

        try {
            setLoading(true);
            setMessage("");

            await API.put(`/tasks/${task._id}`, {
                title: trimmedTitle,
                description: trimmedDescription,
                assignedTo: assignedTo || null,
                priority,
                dueDate: dueDate || null
            });

            setMessage("Task updated successfully!");

            if (onTaskUpdated) {
                await onTaskUpdated();
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to update task"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h3>Edit Task</h3>

            <form onSubmit={handleSubmit}>

                {/* Task Title */}
                <div>
                    <label>Task Title</label>

                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                </div>

                {/* Description */}
                <div>
                    <label>Description</label>

                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                {/* Assign Member */}
                <div>
                    <label>Assign To</label>

                    <select
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                    >
                        <option value="">Unassigned</option>

                        {project.members?.map((member) => (
                            <option
                                key={member._id}
                                value={member._id}
                            >
                                {member.name} ({member.email})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Priority */}
                <div>
                    <label>Priority</label>

                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>

                {/* Due Date */}
                <div>
                    <label>Due Date</label>

                    <input
                        type="date"
                        value={dueDate}
                        min={new Date().toLocaleDateString("en-CA")}
                        onChange={(e) => setDueDate(e.target.value)}
                    />
                </div>

                {/* Buttons */}
                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Saving..." : "Save Changes"}
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>

            </form>

            {message && <p>{message}</p>}
        </div>
    );
}

export default EditTask;
    