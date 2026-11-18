import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { auth, googleProvider, signInWithPopup, isFirebaseConfigured } from '../services/firebase';

export const AuthPages = ({ mode = 'login' }) => {
  const isLogin = mode === 'login';
  const { login, register, loginWithFirebase } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGoogleSignIn = async () => {
    setError('');
    if (!isFirebaseConfigured) {
      setError(
        "Firebase API keys have not been set up yet. To use Google Sign-In, please add your VITE_FIREBASE_API_KEY in frontend/.env. You can still sign in using email & password below!"
      );
      return;
    }

    setGoogleSubmitting(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();
      await loginWithFirebase(idToken);
      navigate(redirect);
    } catch (err) {
      console.error("Firebase Auth Error:", err);
      if (err.code === 'auth/unauthorized-domain') {
        setError(
          `Domain not authorized by Firebase. To enable Google Sign-In on your local Wi-Fi, add "${window.location.hostname}" to Firebase Console -> Authentication -> Settings -> Authorized domains.`
        );
      } else if (err.code === 'auth/api-key-not-valid') {
        setError('Firebase API Key is invalid. Please update VITE_FIREBASE_API_KEY in frontend/.env.');
      } else {
        setError(err.message || 'Firebase Google Sign-In failed.');
      }
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register({
          email: formData.email,
          password: formData.password,
          first_name: formData.firstName,
          last_name: formData.lastName,
          phone_number: formData.phone,
        });
      }
      navigate(redirect);
    } catch (err) {
      const errRes = err.response?.data;
      if (typeof errRes === 'object') {
        const firstErr = Object.values(errRes)[0];
        setError(Array.isArray(firstErr) ? firstErr[0] : JSON.stringify(firstErr));
      } else {
        setError(errRes || 'Authentication failed. Please verify credentials.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="bg-midnight-surface border border-ocean/50 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-white">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-black text-white tracking-tight">
            {isLogin ? 'Welcome Back' : 'Create Your Account'}
          </h1>
          <p className="text-xs text-muted-slate">
            {isLogin ? 'Sign in to access order history & saved addresses' : 'Join Soldout for personalized deals & fast checkout'}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-950/60 border border-rose-500/50 text-rose-200 rounded-xl text-xs font-semibold">
            {error}
          </div>
        )}

        {/* Firebase Google Auth Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleSubmitting || submitting}
          className="w-full py-3 px-4 bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs rounded-xl transition shadow-md flex items-center justify-center gap-2.5 active:scale-95"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          {googleSubmitting ? 'Connecting with Google...' : 'Continue with Google'}
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-ocean/40" />
          <span className="text-[11px] uppercase tracking-wider text-muted-slate font-semibold">Or with email</span>
          <div className="flex-1 h-px bg-ocean/40" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {!isLogin && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-200 font-semibold mb-1">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full p-2.5 bg-midnight border border-ocean/60 text-white placeholder-slate-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-champagne"
                  placeholder="Rahul"
                />
              </div>
              <div>
                <label className="block text-slate-200 font-semibold mb-1">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full p-2.5 bg-midnight border border-ocean/60 text-white placeholder-slate-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-champagne"
                  placeholder="Sharma"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-slate-200 font-semibold mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full p-2.5 bg-midnight border border-ocean/60 text-white placeholder-slate-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-champagne"
              placeholder="customer@example.com"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-slate-200 font-semibold mb-1">Phone Number (Optional)</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full p-2.5 bg-midnight border border-ocean/60 text-white placeholder-slate-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-champagne"
                placeholder="+91 98765 43210"
              />
            </div>
          )}

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-slate-200 font-semibold">Password</label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] font-semibold text-champagne hover:text-white flex items-center gap-1 transition select-none"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Hide Password
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Show Password
                  </>
                )}
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full p-2.5 pr-10 bg-midnight border border-ocean/60 text-white placeholder-slate-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-champagne"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-champagne"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary-white w-full py-3.5"
          >
            {submitting ? 'Please wait...' : isLogin ? 'Sign In' : 'Register Account'}
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-muted-slate">
          {isLogin ? (
            <span>
              Don't have an account yet?{' '}
              <Link to="/register" className="font-bold text-champagne hover:underline">
                Create one
              </Link>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-champagne hover:underline">
                Sign in
              </Link>
            </span>
          )}
        </div>

        {/* Demo credentials tip */}
        <div className="p-3 bg-midnight rounded-xl border border-ocean/40 text-[11px] text-muted-slate space-y-1">
          <p className="font-bold text-slate-200">Demo Customer Login:</p>
          <p>Email: <code className="bg-ocean/30 px-1 py-0.5 rounded text-champagne">customer@example.com</code></p>
          <p>Password: <code className="bg-ocean/30 px-1 py-0.5 rounded text-champagne">CustomerPassword@2026</code></p>
        </div>
      </div>
    </div>
  );
};
