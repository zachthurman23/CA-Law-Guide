import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

const SignUp: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== passwordConfirm) {
      return setError('Passwords do not match');
    }

    setError('');
    setLoading(true);
    try {
      await signup(email, password);
    } catch (err: any) {
      setError('Failed to create an account. The email may already be in use.');
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="bg-red-900 border border-red-700 text-red-200 px-4 py-2 rounded-lg text-center text-sm">{error}</p>}
      <div>
        {/* FIX: Corrected a JSX syntax error by changing a stray quote to the 'className' prop. */}
        <label htmlFor="signup-email" className="block text-sm font-medium text-gray-400 mb-1">Email</label>
        <input
          id="signup-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full bg-gray-700 border-none rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>
      <div>
        {/* FIX: Corrected a JSX syntax error by changing a stray quote to the 'className' prop. */}
        <label htmlFor="signup-password" className="block text-sm font-medium text-gray-400 mb-1">Password</label>
        <input
          id="signup-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full bg-gray-700 border-none rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>
      <div>
        {/* FIX: Corrected a JSX syntax error by changing a stray quote to the 'className' prop. */}
        <label htmlFor="signup-password-confirm" className="block text-sm font-medium text-gray-400 mb-1">Confirm Password</label>
        <input
          id="signup-password-confirm"
          type="password"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          required
          className="w-full bg-gray-700 border-none rounded-lg py-2 px-4 text-gray-200 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center transition-colors"
      >
        {loading ? <Spinner /> : 'Sign Up'}
      </button>
    </form>
  );
};

export default SignUp;