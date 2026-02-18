import type { Metadata } from 'next';
import LoginForm from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Login',
};

export default function LoginPage() {
  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <div className="auth-card__logo">✦</div>
        <h1 className="auth-card__title">Welcome back</h1>
        <p className="auth-card__subtitle">Login to your account</p>
      </div>

      <LoginForm />

      <div className="auth-card__footer">
        Don&apos;t have an account?{' '}
        <a href="/register">Create one</a>
      </div>
    </div>
  );
}
