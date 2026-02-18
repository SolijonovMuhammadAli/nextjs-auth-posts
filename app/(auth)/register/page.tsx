import type { Metadata } from 'next';
import RegisterForm from '@/components/auth/RegisterForm';

export const metadata: Metadata = {
  title: 'Create Account',
};

export default function RegisterPage() {
  return (
    <div className="auth-card">
      <div className="auth-card__header">
        <div className="auth-card__logo">✦</div>
        <h1 className="auth-card__title">Create account</h1>
        <p className="auth-card__subtitle">Join us today</p>
      </div>

      <RegisterForm />

      <div className="auth-card__footer">
        Already have an account?{' '}
        <a href="/login">Login</a>
      </div>
    </div>
  );
}
