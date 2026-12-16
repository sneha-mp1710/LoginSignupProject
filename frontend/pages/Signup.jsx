
import React, { useState } from "react";
import { Link } from "react-router-dom";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async (event) => {
    event.preventDefault();
    setMessage("");
    setSubmitting(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:4000"}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Signup failed.");
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message || "Could not reach the server. Is the backend running?");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>Create Account</h1>
      <form onSubmit={handleSignup}>
        <input type="text" placeholder="Full Name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required />
        <br /><br />
        <input type="email" placeholder="Email Address" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <br /><br />
        <input type="password" placeholder="Password (at least 8 characters)" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
        <br /><br />
        <button type="submit" disabled={submitting}>{submitting ? "Creating account..." : "Create Account"}</button>
      </form>
      {message && <p role="status">{message}</p>}

      <p>
        Already have an account?{" "}
        <Link to="/">Login</Link>
      </p>
    </div>
  );
}

export default Signup;
