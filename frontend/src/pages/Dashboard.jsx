
import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import API from "../services/api";
import ProjectList from "../components/ProjectList";
import CreateProject from "../components/CreateProject";
import MyAssignedTasks from "../components/tasks/MyAssignedTasks";

function Dashboard() {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    // Fetch dashboard statistics
    const fetchStats = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/dashboard/stats");
            setStats(response.data);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load dashboard statistics"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, [refreshTrigger]);

    // Logout
    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    // Refresh dashboard after project or task changes
    const handleDataChanged = () => {
        setRefreshTrigger((prev) => prev + 1);
    };

    return (
        <div className="app-container">

            <h1>Team Project Management Dashboard</h1>

            <button onClick={handleLogout}>
                Logout
            </button>

            <hr />

            <h2>Dashboard Statistics</h2>

            {loading && <p>Loading statistics...</p>}

            {error && <p>{error}</p>}

            {stats && !loading && (
                <div>

                    {/* Project Overview */}
                    <h3>Project Overview</h3>

                    <div className="dashboard-stats">

                        <div className="stat-card projects">
                            <h3>Total Projects</h3>
                            <h2>{stats.totalProjects}</h2>
                        </div>

                        <div className="stat-card total">
                            <h3>Total Tasks</h3>
                            <h2>{stats.totalTasks}</h2>
                        </div>

                    </div>

                    <hr />

                    {/* Task Overview */}
                    <h3>Task Overview</h3>

                    <div className="dashboard-stats">

                        <div className="stat-card todo">
                            <h3>To Do</h3>
                            <h2>{stats.todoTasks}</h2>
                        </div>

                        <div className="stat-card progress">
                            <h3>In Progress</h3>
                            <h2>{stats.inProgressTasks}</h2>
                        </div>

                        <div className="stat-card review">
                            <h3>Under Review</h3>
                            <h2>{stats.reviewTasks}</h2>
                        </div>

                        <div className="stat-card completed">
                            <h3>Completed</h3>
                            <h2>{stats.completedTasks}</h2>
                        </div>

                        <div className="stat-card overdue">
                            <h3>Overdue</h3>
                            <h2>{stats.overdueTasks}</h2>
                        </div>

                    </div>

                </div>
            )}

            <hr />

            {/* My Assigned Tasks */}
            <MyAssignedTasks />

            <hr />

            {/* Create Project */}
            <CreateProject
                onProjectCreated={handleDataChanged}
            />

            {/* Project List */}
            <ProjectList
                refreshTrigger={refreshTrigger}
                onProjectDeleted={handleDataChanged}
                onTaskChanged={handleDataChanged}
            />

        </div>
    );
}

export default Dashboard;
