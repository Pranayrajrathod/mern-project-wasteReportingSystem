import React, { useState } from 'react';
import axios from 'axios';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/auth/login', { username, password });
      console.log(response.data); // Handle the response (e.g., store token)
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="container mt-5 mx-auto">
      <h2 className="text-center text-primary mx-auto">Login</h2>
      <form onSubmit={handleLogin} className="mt-4">
        <div className="mb-3">
          <input type="text" className="form-control" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
        </div>
        <div className="mb-3">
          <input type="password" className="form-control" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-primary w-100">Login</button>
      </form>
    </div>
  );
};

export default Login;