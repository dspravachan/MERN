
import { useEffect, useState } from "react";
import api from "../../services/api";

function MyAssignedTasks() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Search and filter states
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [dueDateFilter, setDueDateFilter] = useState("all");
    const [sortBy, setSortBy] = useState("default");

    // Clear all search, filters and sorting
    const clearFilters = () => {
        setSearch("");
        setStatusFilter("all");
        setPriorityFilter("all");
        setDueDateFilter("all");
        setSortBy("default");
    };

    // Fetch assigned tasks
    const fetchMyTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/tasks/my-tasks");
            setTasks(response.data.tasks || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load your assigned tasks"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyTasks();
    }, []);

    // Filter tasks
    const filteredTasks = tasks.filter((task) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
            task.title?.toLowerCase().includes(searchText) ||
            task.description?.toLowerCase().includes(searchText) ||
            task.projectId?.name?.toLowerCase().includes(searchText);

        const matchesStatus =
            statusFilter === "all" || task.status === statusFilter;

        const matchesPriority =
            priorityFilter === "all" || task.priority === priorityFilter;

        let matchesDueDate = true;

        if (dueDateFilter !== "all") {
            if (!task.dueDate) {
                matchesDueDate = false;
            } else {
                const dueDate = new Date(task.dueDate);
                const today = new Date();

                today.setHours(0, 0, 0, 0);
                dueDate.setHours(0, 0, 0, 0);

                if (dueDateFilter === "overdue") {
                    matchesDueDate =
                        dueDate < today && task.status !== "done";
                }

                if (dueDateFilter === "upcoming") {
                    matchesDueDate =
                        dueDate >= today && task.status !== "done";
                }
            }
        }

        return (
            matchesSearch &&
            matchesStatus &&
            matchesPriority &&
            matchesDueDate
        );
    });

    // Sort filtered tasks
    const sortedTasks = [...filteredTasks].sort((a, b) => {
        if (sortBy === "oldest") {
            return (
                new Date(a.dueDate || "9999-12-31") -
                new Date(b.dueDate || "9999-12-31")
            );
        }

        if (sortBy === "newest") {
            return (
                new Date(b.dueDate || "1900-01-01") -
                new Date(a.dueDate || "1900-01-01")
            );
        }

        const priorityOrder = {
            high: 3,
            medium: 2,
            low: 1
        };

        if (sortBy === "highPriority") {
            return (
                (priorityOrder[b.priority] || 0) -
                (priorityOrder[a.priority] || 0)
            );
        }

        if (sortBy === "lowPriority") {
            return (
                (priorityOrder[a.priority] || 0) -
                (priorityOrder[b.priority] || 0)
            );
        }

        return 0;
    });

    if (loading) {
        return <p>Loading your tasks...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <div className="my-assigned-tasks">

            <h2>My Assigned Tasks</h2>

<button
    onClick={fetchMyTasks}
    disabled={loading}
>
    {loading ? "Refreshing..." : "Refresh Tasks"}
</button>

            {tasks.length === 0 ? (
                <p>No tasks assigned to you yet.</p>
            ) : (
                <>

                    {/* Search */}
                    <input
                        type="text"
                        placeholder="Search tasks by title, description or project..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="review">Under Review</option>
                        <option value="done">Completed</option>
                    </select>

                    {/* Priority Filter */}
                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                        <option value="all">All Priorities</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>

                    {/* Due Date Filter */}
                    <select
                        value={dueDateFilter}
                        onChange={(e) => setDueDateFilter(e.target.value)}
                    >
                        <option value="all">All Due Dates</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="overdue">Overdue</option>
                    </select>

                    {/* Sorting */}
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="default">Default Order</option>
                        <option value="oldest">Due Date: Oldest First</option>
                        <option value="newest">Due Date: Newest First</option>
                        <option value="highPriority">
                            Priority: High to Low
                        </option>
                        <option value="lowPriority">
                            Priority: Low to High
                        </option>
                    </select>

                    {/* Clear Filters */}
                    <button onClick={clearFilters}>
                        Clear Filters
                    </button>

                    {/* Task Count */}
                    <p>
                        Showing {sortedTasks.length} of {tasks.length} tasks
                    </p>

                    {/* Task List */}
                    {sortedTasks.length === 0 ? (
                        <p>No tasks match your search or filters.</p>
                    ) : (
                        <div className="task-list">

                            {sortedTasks.map((task) => (
                                <div
                                    className="task-card"
                                    key={task._id}
                                >
                                    <h3>{task.title}</h3>

                                    <p>{task.description}</p>

                                    <p>
                                        <strong>Project:</strong>{" "}
                                        {task.projectId?.name || "N/A"}
                                    </p>

                                    <p>
                                        <strong>Status:</strong>{" "}
                                        {task.status}
                                    </p>

                                    <p>
                                        <strong>Priority:</strong>{" "}
                                        {task.priority}
                                    </p>

                                    <p>
                                        <strong>Due Date:</strong>{" "}
                                        {task.dueDate
                                            ? new Date(
                                                task.dueDate
                                            ).toLocaleDateString()
                                            : "Not set"}
                                    </p>

                                </div>
                            ))}

                        </div>
                    )}

                </>
            )}

        </div>
    );
}

export default MyAssignedTasks;
