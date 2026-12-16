
import React, { useEffect, useState } from "react";
import API from "../services/api";
import ProjectDetails from "./projects/ProjectDetails";

function ProjectList({
    refreshTrigger,
    onProjectDeleted,
    onTaskChanged
}) {
    const [projects, setProjects] = useState([]);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedProjectId, setSelectedProjectId] = useState(null);

    // Fetch projects and current user
    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const userResponse = await API.get("/auth/profile");

            const userId =
                userResponse.data.user?._id ||
                userResponse.data.user?.id ||
                userResponse.data.userId;

            if (!userId) {
                throw new Error("Unable to identify logged-in user");
            }

            setCurrentUserId(String(userId));

            const response = await API.get("/projects");

            setProjects(response.data.projects || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to load projects"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, [refreshTrigger]);

    if (loading) {
        return <p>Loading projects...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    // Show selected project details
    if (selectedProjectId) {
        return (
            <ProjectDetails
                projectId={selectedProjectId}
                onBack={() => setSelectedProjectId(null)}
                onProjectDeleted={() => {
                    setSelectedProjectId(null);
                    onProjectDeleted();
                }}
                onTaskChanged={onTaskChanged}
            />
        );
    }

    // Separate owned and member projects
    const ownedProjects = projects.filter((project) =>
        String(project.owner?._id || project.owner) === currentUserId
    );

    const memberProjects = projects.filter((project) =>
        String(project.owner?._id || project.owner) !== currentUserId
    );

    // Display projects
    const renderProjects = (projectList) => {
        if (projectList.length === 0) {
            return <p>No projects found.</p>;
        }

        return projectList.map((project) => (
            <div
                key={project._id}
                style={{
                    background: "white",
                    padding: "15px",
                    margin: "12px 0",
                    borderRadius: "8px",
                    border: "1px solid #ddd"
                }}
            >
                <h3
                    onClick={() => setSelectedProjectId(project._id)}
                    style={{
                        cursor: "pointer",
                        color: "#2563eb"
                    }}
                >
                    {project.name}
                </h3>

                <p>
                    {project.description || "No description available."}
                </p>

                <p>
                    Owner: {project.owner?.name || "Unknown"}
                </p>
            </div>
        ));
    };

    return (
        <div>
            <h2>My Owned Projects</h2>
            <p>Projects you created and manage.</p>

            {renderProjects(ownedProjects)}

            <hr />

            <h2>Projects I'm a Member Of</h2>
            <p>Projects created by other users that you joined.</p>

            {renderProjects(memberProjects)}
        </div>
    );
}

export default ProjectList;
