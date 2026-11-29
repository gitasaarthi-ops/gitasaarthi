'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, Sparkles, CheckCircle, ArrowRight, ShieldCheck, Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GitaSaarthiLogo from '../common/GitaSaarthiLogo';

export default function AuthModal() {
  const { showAuthModal, setShowAuthModal, user, signIn, signUp, signInWithGoogle, signInAsGuest, signOut } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!showAuthModal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      if (mode === 'signin') {
        const res = await signIn(email, password);
        if (res.error) {
          setErrorMessage(res.error);
        }
      } else {
        if (!name.trim()) {
          setErrorMessage('Please enter your name');
          setIsLoading(false);
          return;
        }
        const res = await signUp(email, password, name);
        if (res.error) {
          setErrorMessage(res.error);
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.25 }}
          className="relative w-full max-w-sm bg-[#FAF8F5] rounded-3xl border border-[#E8E1D3] shadow-2xl overflow-hidden p-6 space-y-4"
        >
          {/* Close button */}
          <button
            onClick={() => setShowAuthModal(false)}
            className="absolute top-4 right-4 p-1.5 rounded-full text-[#788A82] hover:text-[#075B42] hover:bg-[#E9EFE8] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* If already signed in, show Profile Card & Sign Out */}
          {user ? (
            <div className="text-center space-y-4 pt-2">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#075B42] to-[#0D7A5A] text-white flex items-center justify-center font-serif text-2xl font-bold mx-auto border-2 border-[#D6A84B] shadow-md">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#853F00] text-[10px] font-bold border border-[#FDE68A]">
                  <Sparkles className="w-3 h-3 text-[#D6A84B]" />
                  <span>{user.isGuest ? 'Guest Seeker' : 'Verified Seeker'}</span>
                </span>
                <h2 className="text-lg font-serif font-bold text-[#075B42] mt-1">
                  {user.name}
                </h2>
                <p className="text-xs text-[#788A82] font-mono">{user.email}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#E8E1D3] text-left text-xs space-y-2">
                <div className="flex items-center justify-between text-[#4A5B53]">
                  <span>Member Since:</span>
                  <span className="font-semibold text-[#075B42]">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#4A5B53]">
                  <span>Audio Sync:</span>
                  <span className="font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Active
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="w-full py-2.5 rounded-xl bg-[#075B42] text-white text-xs font-bold hover:bg-[#0D7A5A] transition-colors cursor-pointer"
                >
                  Return to App
                </button>
                <button
                  onClick={async () => {
                    await signOut();
                    setShowAuthModal(false);
                  }}
                  className="w-full py-2.5 rounded-xl bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Brand Logo & Header */}
              <div className="text-center space-y-1">
                <GitaSaarthiLogo size="sm" showSubtitle={false} />
                <h2 className="text-lg font-serif font-bold text-[#075B42] tracking-tight">
                  {mode === 'signin' ? 'Welcome Back, Seeker' : 'Begin Your Spiritual Path'}
                </h2>
                <p className="text-[11px] text-[#4A5B53]">
                  Track your listening line, saved shlokas, and daily streaks.
                </p>
              </div>

              {/* 1-Click Google Authentication */}
              <button
                type="button"
                disabled={isLoading}
                onClick={async () => {
                  setIsLoading(true);
                  setErrorMessage('');
                  const res = await signInWithGoogle();
                  if (res.error) {
                    setErrorMessage(res.error);
                  }
                  setIsLoading(false);
                }}
                className="w-full py-2.5 px-3 rounded-2xl bg-white hover:bg-[#FAF8F5] border border-[#CBD7CA] text-[#25372F] text-xs font-bold transition-all shadow-2xs flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 hover:border-[#075B42]"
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
                <span>Continue with Google</span>
              </button>

              {/* Divider */}
              <div className="flex items-center gap-2 pt-1">
                <div className="flex-1 h-px bg-[#E8E1D3]" />
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#788A82]">
                  or email & password
                </span>
                <div className="flex-1 h-px bg-[#E8E1D3]" />
              </div>

              {/* Mode Toggle Tabs */}
              <div className="flex bg-[#E9EFE8] p-1 rounded-2xl border border-[#CBD7CA] text-xs font-bold">
                <button
                  onClick={() => {
                    setMode('signin');
                    setErrorMessage('');
                  }}
                  className={`flex-1 py-1.5 rounded-xl transition-all cursor-pointer ${
                    mode === 'signin' ? 'bg-[#075B42] text-white shadow-xs' : 'text-[#4A5B53] hover:text-[#075B42]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setMode('signup');
                    setErrorMessage('');
                  }}
                  className={`flex-1 py-1.5 rounded-xl transition-all cursor-pointer ${
                    mode === 'signup' ? 'bg-[#075B42] text-white shadow-xs' : 'text-[#4A5B53] hover:text-[#075B42]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] font-medium leading-relaxed">
                  {errorMessage}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3">
                {mode === 'signup' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#4A5B53]">
                      Your Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#788A82] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Arjuna"
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#E8E1D3] text-xs text-[#25372F] focus:outline-none focus:border-[#075B42]"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#4A5B53]">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#788A82] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seeker@gitasaarthi.app"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#E8E1D3] text-xs text-[#25372F] focus:outline-none focus:border-[#075B42]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#4A5B53]">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#788A82] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#E8E1D3] text-xs text-[#25372F] focus:outline-none focus:border-[#075B42]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-xl bg-[#075B42] text-white text-xs font-bold hover:bg-[#0D7A5A] transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isLoading ? (
                    <span>Authenticating...</span>
                  ) : (
                    <>
                      <span>{mode === 'signin' ? 'Sign In to GitaSaarthi' : 'Create Free Account'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              {/* Or One-Click Guest Seeker Login */}
              <div className="pt-1 border-t border-[#E8E1D3] text-center space-y-2">
                <span className="text-[10px] text-[#788A82] uppercase tracking-wider block">
                  or quick access without password
                </span>
                <button
                  type="button"
                  onClick={() => signInAsGuest('Devoted Seeker')}
                  className="w-full py-2 rounded-xl bg-[#FAF6EC] hover:bg-[#FEF3C7] border border-[#D6A84B]/40 text-[#853F00] text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D6A84B]" />
                  <span>Continue as Guest Seeker</span>
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
