import React, { useState } from 'react';
import Login from './Login';
import SignUp from './SignUp';
import { ShieldCheckIcon, GoogleIcon } from './IconComponents';
import { useAuth } from '../context/AuthContext';

const AuthPage: React.FC = () => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [googleError, setGoogleError] = useState('');
  const { signInWithGoogle } = useAuth();

  const handleGoogleSignIn = async () => {
    setGoogleError('');
    try {
        await signInWithGoogle();
    } catch (error: any) {
        let message = "Failed to sign in with Google. Please try again.";
        if (error.code === 'auth/popup-blocked') {
            message = "Google Sign-In pop-up was blocked by your browser. Please allow pop-ups for this site.";
        } else if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
            return; // Don't show an error if the user intentionally closes the pop-up.
        } else {
             console.error("Google Sign-In Error:", error.code, error.message);
             message = "An unexpected error occurred with Google Sign-In. Ensure your Firebase project is correctly configured."
        }
        setGoogleError(message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 p-4">
      <div className="max-w-md w-full mx-auto p-8 bg-gray-800 rounded-xl shadow-lg border border-gray-700">
        <div className="flex flex-col items-center mb-6">
            <ShieldCheckIcon className="h-12 w-12 text-blue-400 mb-3" />
            <h1 className="text-3xl font-bold text-gray-100 tracking-wider text-center">
              CA Law Field Guide
            </h1>
            <p className="text-gray-400 mt-1">Please sign in or create an account.</p>
        </div>

        {googleError && <p className="mb-4 bg-red-900 border border-red-700 text-red-200 px-4 py-2 rounded-lg text-center text-sm">{googleError}</p>}

        <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors border border-gray-300"
        >
            <GoogleIcon className="h-6 w-6" />
            Sign in with Google
        </button>

        <div className="my-6 flex items-center">
            <div className="flex-grow border-t border-gray-600"></div>
            <span className="flex-shrink mx-4 text-gray-400 text-sm">OR</span>
            <div className="flex-grow border-t border-gray-600"></div>
        </div>

        {isLoginView ? <Login /> : <SignUp />}

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLoginView(!isLoginView)}
            className="text-sm font-medium text-blue-400 hover:text-blue-300"
          >
            {isLoginView ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;