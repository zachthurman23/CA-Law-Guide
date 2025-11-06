import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError('Failed to sign in. Please check your credentials.');
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="bg-red-900 border border-red-700 text-red-200 px-4 py-2 rounded-lg text-center text-sm">{error}</p>}
      <div>
        <label htmlFor="login-email" className="block text-sm font-medium text-gray-400 mb-1">Email</label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full bg-gray-700 border-none rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>
      <div>
        {/* FIX: Corrected a JSX syntax error by changing a stray quote to the 'className' prop. */}
        <label htmlFor="login-password" className="block text-sm font-medium text-gray-400 mb-1">Password</label>
        <input
          id="login-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full bg-gray-700 border-none rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition-colors"
      >
        {loading ? <Spinner /> : 'Sign In'}
      </button>
    </form>
  );
};

export default Login;