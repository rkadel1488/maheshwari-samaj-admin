import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Mail, Lock } from 'lucide-react';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-maroon-900 via-maroon-800 to-maroon-950 flex items-center justify-center p-4">
      {/* Decorative circles */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-maroon-700/30 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-gold-500/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-maroon-800 px-8 py-8 text-center">
            <div className="w-16 h-16 bg-gold-500 rounded-2xl flex items-center justify-center text-maroon-900 text-3xl font-bold mx-auto mb-4 shadow-lg">
              ॐ
            </div>
            <h1 className="text-xl font-bold text-white">Maheshwari Samaj Biratnagar</h1>
            <p className="text-maroon-200 text-sm mt-1">Admin Dashboard</p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Sign in to continue</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@maheshwarisamaj.org.np"
                icon={<Mail size={16} />}
                required
                autoComplete="email"
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                icon={<Lock size={16} />}
                required
                autoComplete="current-password"
              />
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}
              <Button type="submit" loading={loading} className="w-full justify-center mt-2" size="lg">
                Sign In
              </Button>
            </form>
            <p className="text-xs text-center text-gray-400 mt-6">
              Restricted to authorized committee members only
            </p>
          </div>
        </div>

        <p className="text-center text-maroon-300 text-xs mt-6">
          © 2082 Maheshwari Samaj Biratnagar · Design Studio Blueberry
        </p>
      </div>
    </div>
  );
}
