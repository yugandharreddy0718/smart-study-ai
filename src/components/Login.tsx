import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, BookOpen, BrainCircuit, BarChart3, AlertCircle } from 'lucide-react';
import { signInWithGoogle, signInWithEmail, registerWithEmail, resetPassword } from '../lib/firebase';
import { cn } from '../lib/utils';

export default function Login() {
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleLogin = async () => {
    setSigningIn(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Failed to sign in. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSigningIn(true);
    setError(null);
    setInfo(null);

    if (!email) {
      setError('Please enter your email address.');
      setSigningIn(false);
      return;
    }

    if (isResetting) {
      try {
        await resetPassword(email);
        setInfo('Password reset email sent. Please check your inbox.');
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'Failed to send reset email.');
      } finally {
        setSigningIn(false);
      }
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      setSigningIn(false);
      return;
    }

    if (isRegistering && password !== confirmPassword) {
      setError('Passwords do not match.');
      setSigningIn(false);
      return;
    }

    try {
      if (isRegistering) {
        await registerWithEmail(email, password);
      } else {
        await signInWithEmail(email, password);
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'Failed to sign in. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-brand-secondary/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl relative z-10 border border-slate-100"
      >
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-16 h-16 bg-brand-primary rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-brand-primary/30">
            <Sparkles className="text-white w-8 h-8" />
          </div>
          <h1 className="font-display font-bold text-3xl text-slate-900 mb-2 tracking-tight">SmartStudy AI</h1>
          <p className="text-slate-500 font-medium">Your personal AI-powered study companion.</p>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-4 mb-8">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>{isRegistering ? 'Create an account' : isResetting ? 'Reset your password' : 'Sign in with email'}</span>
            <button
              type="button"
              onClick={() => {
                setIsRegistering((value) => !value);
                setIsResetting(false);
                setError(null);
                setInfo(null);
              }}
              className="font-semibold text-brand-primary hover:text-brand-secondary transition-colors"
            >
              {isRegistering ? 'Use existing account' : 'Create account'}
            </button>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="text-slate-600 text-sm">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-brand-primary"
                placeholder="you@example.com"
              />
            </label>

            {!isResetting && (
              <label className="block">
                <span className="text-slate-600 text-sm">Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-brand-primary"
                  placeholder="Enter your password"
                />
              </label>
            )}

            {isRegistering && !isResetting && (
              <label className="block">
                <span className="text-slate-600 text-sm">Confirm Password</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-brand-primary"
                  placeholder="Repeat your password"
                />
              </label>
            )}

            {!isRegistering && !isResetting && (
              <button
                type="button"
                onClick={() => {
                  setIsResetting(true);
                  setError(null);
                  setInfo(null);
                }}
                className="text-right w-full text-sm font-semibold text-brand-primary hover:text-brand-secondary transition-colors"
              >
                Forgot password?
              </button>
            )}

            {isResetting && (
              <button
                type="button"
                onClick={() => {
                  setIsResetting(false);
                  setError(null);
                  setInfo(null);
                }}
                className="text-right w-full text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors"
              >
                Back to sign in
              </button>
            )}

            {info && (
              <div className="mt-2 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-700 text-sm">
                {info}
              </div>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full bg-slate-900 text-white py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-[0.98] shadow-lg shadow-slate-900/20 disabled:opacity-50"
            >
              {signingIn ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span>{isResetting ? 'Send reset link' : isRegistering ? 'Create account' : 'Continue with Email'}</span>
              )}
              <ArrowRight className="w-5 h-5 ml-auto opacity-50" />
            </button>
          </div>
        </form>

        <div className="relative mb-6">
          <div className="absolute inset-x-0 top-1/2 h-px bg-slate-200" />
          <p className="relative mx-auto inline-block bg-white px-4 text-sm text-slate-400">or</p>
        </div>

        <button 
          onClick={handleLogin}
          disabled={signingIn}
          className="w-full bg-slate-900 text-white py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-[0.98] shadow-lg shadow-slate-900/20 disabled:opacity-50"
        >
          {signingIn ? (
             <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
          )}
          {!signingIn ? 'Continue with Google' : 'Signing in...'}
          <ArrowRight className="w-5 h-5 ml-auto opacity-50" />
        </button>

        {error && (
          <div className="mt-4 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-sm animate-shake">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-slate-400">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </motion.div>
    </div>
  );
}

function FeatureItem({ icon: Icon, text, color }: { icon: any, text: string, color: string }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", color)}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-slate-700 font-medium text-sm">{text}</span>
    </div>
  );
}
