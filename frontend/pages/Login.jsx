
import { Link } from "react-router-dom";
import React, { useState } from "react";
import "./Login.css";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage("");
        setSubmitting(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:4000"}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Login failed.");
            localStorage.setItem("authToken", data.token);
            setMessage(data.message);
        } catch (error) {
            setMessage(error.message || "Could not reach the server. Is the backend running?");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="login-container">

            <div className="login-box">

                <h1>Welcome Back!</h1>
                <p>Login to your account</p>

                <form onSubmit={handleLogin}>

                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={submitting}>{submitting ? "Logging in..." : "Login"}</button>
                    {message && <p role="status">{message}</p>}

                </form>

                <p className="signup-text">
                    Don't have an account?{" "}
                    <Link to="/signup">Sign up</Link>
                </p>

            </div>

        </div>
    );
}

export default Login;
