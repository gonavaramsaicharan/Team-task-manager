import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/useAuthStore.js';
import { useDataStore } from '../store/useDataStore.js';
import { useNavigate } from 'react-router-dom';
import TiltCard from '../components/TiltCard.jsx';
import { Loader2, Eye, EyeOff, Zap } from 'lucide-react';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'member' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { register, signIn } = useAuthStore();
  const addMember = useDataStore((state) => state.addMember);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    await new Promise((r) => setTimeout(r, 500));

    if (isLogin) {
      const result = signIn(formData.email, formData.password);
      if (!result.success) {
        setError(result.error || 'Sign in failed.');
      } else {
        navigate('/');
      }
    } else {
      if (formData.name.trim().length < 2) {
        setError('Name must be at least 2 characters.');
        setLoading(false);
        return;
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters.');
        setLoading(false);
        return;
      }
      const result = register({
        name: formData.name.trim(),
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });
      if (!result.success) {
        setError(result.error || 'Registration failed.');
      } else {
        const signInResult = signIn(formData.email, formData.password);
        if (signInResult.success) {
          const user = useAuthStore.getState().user;
          if (user) addMember(user);
          navigate('/');
        }
      }
    }
    setLoading(false);
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setFormData({ name: '', email: '', password: '', role: 'member' });
  };

  const inputStyle = {
    width: '100%',
    background: 'rgba(0,0,0,0.35)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: '13px 16px',
    color: '#f0ece4',
    fontFamily: 'Inter, sans-serif',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.25s, box-shadow 0.25s',
  };

  const selectStyle = {
    ...inputStyle,
    appearance: 'none',
    WebkitAppearance: 'none',
    cursor: 'pointer',
  };

  return (
    <div style={{
      minHeight: '100vh', width: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <TiltCard style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ padding: '40px 36px' }}>

          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              width: 52, height: 52,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #c9a84c 0%, #f0d080 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 18px',
              boxShadow: '0 6px 24px rgba(201,168,76,0.4)',
            }}>
              <Zap size={24} color="#07070f" strokeWidth={2.5} />
            </div>

            <h1 style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 30,
              fontWeight: 700,
              color: '#f0ece4',
              margin: 0,
              lineHeight: 1.1,
            }}>
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p style={{ color: '#8e8a98', fontSize: 13, marginTop: 8, marginBottom: 0 }}>
              {isLogin ? 'Sign in with your registered credentials' : 'Register a new Team account'}
            </p>
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                style={{
                  marginBottom: 16, padding: '11px 14px',
                  borderRadius: 10,
                  background: 'rgba(244,63,94,0.1)',
                  border: '1px solid rgba(244,63,94,0.22)',
                  color: '#f43f5e', fontSize: 13, textAlign: 'center',
                }}
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            
            <AnimatePresence mode="popLayout">
              {!isLogin && (
                <motion.div
                  key="signup-fields"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 16 }}
                >
                  {/* Name */}
                  <div>
                    <label className="label">Full Name</label>
                    <input
                      id="signup-name"
                      type="text"
                      required={!isLogin}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={inputStyle}
                      placeholder="John Doe"
                      onFocus={(e) => {
                        e.target.style.borderColor = 'rgba(201,168,76,0.45)';
                        e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = 'rgba(255,255,255,0.08)';
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                  </div>

                  {/* Role */}
                  <div>
                    <label className="label">Role</label>
                    <select
                      id="signup-role"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      style={selectStyle}
                      onFocus={(e) => {
                        e.target.style.borderColor = 'rgba(201,168,76,0.45)';
                        e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = 'rgba(255,255,255,0.08)';
                        e.target.style.boxShadow = 'none';
                      }}
                    >
                      <option value="admin" style={{ background: '#0e0b1c' }}>Admin</option>
                      <option value="member" style={{ background: '#0e0b1c' }}>Member</option>
                    </select>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email */}
            <div>
              <label className="label">Email Address</label>
              <input
                id="auth-email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                style={inputStyle}
                placeholder="you@example.com"
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(201,168,76,0.45)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255,255,255,0.08)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  style={{ ...inputStyle, paddingRight: 44 }}
                  placeholder={isLogin ? '••••••••' : 'Min. 6 characters'}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'rgba(201,168,76,0.45)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(201,168,76,0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.08)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 13, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: '#4a4658', padding: 4, display: 'flex', alignItems: 'center',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#c9a84c'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#4a4658'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              id="auth-submit"
              type="submit"
              disabled={loading}
              className="btn-gold"
              style={{
                width: '100%', marginTop: 8,
                padding: '14px 24px',
                fontSize: 14, fontFamily: 'Inter, sans-serif',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}
            >
              {loading ? (
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
              ) : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ color: '#4a4658', fontSize: 11 }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.07)' }} />
          </div>

          {/* Switch mode */}
          <p style={{ textAlign: 'center', fontSize: 13, color: '#8e8a98', margin: 0 }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={switchMode}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#c9a84c', fontWeight: 600, fontSize: 13,
                textDecoration: 'underline', textUnderlineOffset: 3,
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#f0d080'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#c9a84c'}
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>

        </div>
      </TiltCard>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}


