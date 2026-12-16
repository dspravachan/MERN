
import React, { useEffect, useState } from "react";
import API from "../../services/api";

import EditProject from "./EditProject";
import MemberManagement from "./MemberManagement";
import CreateTask from "../tasks/CreateTask";
import TaskList from "../tasks/TaskList";


function ProjectDetails({
    projectId,
    onBack,
    onProjectDeleted,
    onTaskChanged
}) {

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [isEditing, setIsEditing] = useState(false);

    const [currentUserId, setCurrentUserId] = useState(null);

    const [taskRefreshTrigger, setTaskRefreshTrigger] = useState(0);

    // Fetch project details
    const fetchProject = async () => {
        try {
            setLoading(true);

            const response = await API.get(`/projects/${projectId}`);

            setProject(response.data.project || response.data);
            setError("");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load project details"
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch logged-in user's profile
    const fetchCurrentUser = async () => {
        try {
            const response = await API.get("/auth/profile");

            const userId =
                response.data.user?._id ||
                response.data.user?.id ||
                response.data.userId;

            if (userId) {
                setCurrentUserId(String(userId));
            } else {
                setError("Unable to identify the logged-in user");
            }

        } catch (error) {
            console.error("Unable to fetch current user:", error);

            setError(
                error.response?.data?.message ||
                "Unable to identify the logged-in user"
            );
        }
    };

    // Load project and user information
    useEffect(() => {
        fetchProject();
        fetchCurrentUser();
    }, [projectId]);

    // Check whether logged-in user is project owner
    const isOwner =
        currentUserId !== null &&
        String(project?.owner?._id || project?.owner) ===
        String(currentUserId);

    // Refresh task list after task changes
    const handleTaskChanged = () => {
    setTaskRefreshTrigger((prev) => prev + 1);

    if (onTaskChanged) {
        onTaskChanged();
    }
};

    // Delete project - OWNER ONLY
    const handleDelete = async () => {

        if (!isOwner) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        try {
            await API.delete(`/projects/${projectId}`);

            alert("Project deleted successfully!");

            onProjectDeleted();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete project"
            );
        }
    };

    // Loading state
    if (loading || currentUserId === null) {
        return <p>Loading project details...</p>;
    }

    // Error state
    if (error) {
        return <p>{error}</p>;
    }

    // Project not found
    if (!project) {
        return <p>Project not found.</p>;
    }

    // Show edit project form - OWNER ONLY
    if (isEditing && isOwner) {
        return (
            <EditProject
                project={project}
                onProjectUpdated={async () => {
                    setIsEditing(false);
                    await fetchProject();
                }}
                onCancel={() => setIsEditing(false)}
            />
        );
    }

    return (
        <div>

            {/* Back button */}
            <button onClick={onBack}>
                Back to Projects
            </button>

            <hr />

            {/* Project details */}
            <h2>{project.name}</h2>

            <p>
                {project.description || "No description available."}
            </p>

            {/* Owner-only project controls */}
            {isOwner && (
                <>
                    <button onClick={() => setIsEditing(true)}>
                        Edit Project
                    </button>

                    <button onClick={handleDelete}>
                        Delete Project
                    </button>
                </>
            )}

            <hr />

            {/* Project owner */}
            <h3>Project Owner</h3>

            <p>{project.owner?.name || "Unknown"}</p>

            <p>{project.owner?.email || ""}</p>

            <hr />

            {/* Member management - OWNER ONLY */}
            {isOwner && (
                <MemberManagement
                    project={project}
                    onMembersUpdated={fetchProject}
                />
            )}

            {!isOwner && (
                <div>
                    <h3>Project Team</h3>

                    {project.members?.length > 0 ? (
                        project.members.map((member) => (
                            <div key={member._id}>
                                <p><strong>{member.name}</strong></p>
                                <p>{member.email}</p>
                            </div>
                        ))
                    ) : (
                        <p>No team members found.</p>
                    )}
                </div>
            )}

            <hr />

            {/* Task management */}
            <h3>Task Management</h3>

            {/* Create task - OWNER ONLY */}
            {isOwner && (
                <CreateTask
                    project={project}
                    onTaskCreated={handleTaskChanged}
                />
            )}

            {/* Task list - OWNER AND MEMBERS */}
            <TaskList
                project={{
                    ...project,
                    currentUserId
                }}
                refreshTrigger={taskRefreshTrigger}
                onTaskChanged={handleTaskChanged}
                isOwner={isOwner}
            />

            <hr />

            {/* Project creation date */}
            <p>
                Created:{" "}
                {project.createdAt
                    ? new Date(project.createdAt).toLocaleDateString()
                    : "Unknown"}
            </p>

        </div>
    );
}

export default ProjectDetails;
