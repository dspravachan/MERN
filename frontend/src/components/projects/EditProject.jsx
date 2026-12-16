
import React, { useState } from "react";
import API from "../../services/api";

function EditProject({ project, onProjectUpdated, onCancel }) {
    const [name, setName] = useState(project.name);
    const [description, setDescription] = useState(
        project.description || ""
    );
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate project name
        const trimmedName = name.trim();
        const trimmedDescription = description.trim();

        if (!trimmedName) {
            setMessage("Please enter a valid project name.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            await API.put(`/projects/${project._id}`, {
                name: trimmedName,
                description: trimmedDescription
            });

            setMessage("Project updated successfully!");

            if (onProjectUpdated) {
                await onProjectUpdated();
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to update project"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>Edit Project</h2>

            <form onSubmit={handleSubmit}>

                {/* Project Name */}
                <div>
                    <label>Project Name</label>

                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                {/* Project Description */}
                <div>
                    <label>Project Description</label>

                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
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

export default EditProject;
