
import React, { useState, useContext } from "react";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
    e.preventDefault();
    

    try {
        const response = await API.post(
    "/auth/login",
    { email, password }
);

        login(response.data.token);

        setMessage("Login successful!");
navigate("/dashboard");

    } catch (error) {
        setMessage(
            error.response?.data?.message || "Login failed"
        );
    }
};

    return (
        <div>
            <h1>Login</h1>

            <form onSubmit={handleLogin}>
                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                <p>{message}</p>
                <button type="submit">Login</button>
            </form>
        </div>
    );
}

export default Login;
