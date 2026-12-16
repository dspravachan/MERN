
import React, { useState } from "react";
import API from "../services/api";

function CreateProject({ onProjectCreated }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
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

            const response = await API.post("/projects", {
                name: trimmedName,
                description: trimmedDescription
            });

            setMessage(
                response.data.message ||
                "Project created successfully!"
            );

            setName("");
            setDescription("");

            if (onProjectCreated) {
                onProjectCreated();
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to create project."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>Create New Project</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Project Name</label>

                    <input
                        type="text"
                        placeholder="Enter project name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                <div>
                    <label>Project Description</label>

                    <textarea
                        placeholder="Enter project description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Creating..." : "Create Project"}
                </button>
            </form>

            {message && <p>{message}</p>}
        </div>
    );
}

export default CreateProject;
