
import React, { useState } from "react";
import API from "../../services/api";

function MemberManagement({ project, onMembersUpdated }) {
    const [email, setEmail] = useState("");
    const [removeEmail, setRemoveEmail] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // Add team member
    const handleAddMember = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setMessage("");

            await API.post(`/projects/${project._id}/members`, {
                email
            });

            setMessage("Member added successfully!");
            setEmail("");

            await onMembersUpdated();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to add member"
            );
        } finally {
            setLoading(false);
        }
    };

    // Remove team member using email
    const handleRemoveMember = async (e) => {
        e.preventDefault();

        const member = project.members.find(
            (m) =>
                m.email?.toLowerCase() ===
                removeEmail.trim().toLowerCase()
        );

        if (!member) {
            setMessage("No project member found with this email.");
            return;
        }

        if (member._id === project.owner?._id) {
            setMessage("The project owner cannot be removed.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to remove ${member.email}?`
        );

        if (!confirmed) return;

        try {
            setLoading(true);
            setMessage("");

            await API.delete(
                `/projects/${project._id}/members/${member._id}`
            );

            setMessage("Member removed successfully!");
            setRemoveEmail("");

            await onMembersUpdated();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to remove member"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h3>Team Member Management</h3>

            <h4>Add Member</h4>

            <form onSubmit={handleAddMember}>
                <input
                    type="email"
                    placeholder="Enter registered email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    Add Member
                </button>
            </form>

            <hr />

            <h4>Remove Member</h4>

            <form onSubmit={handleRemoveMember}>
                <input
                    type="email"
                    placeholder="Enter member email to remove"
                    value={removeEmail}
                    onChange={(e) => setRemoveEmail(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    Remove Member
                </button>
            </form>

            <p>{message}</p>

            <hr />

            <h4>Project Members</h4>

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
    );
}

export default MemberManagement;
