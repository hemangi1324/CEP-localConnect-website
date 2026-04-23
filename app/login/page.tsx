import LoginForm from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Login - Skills & Volunteer Platform',
  description: 'Sign in to your account',
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-center text-slate-900 mb-2">
            Welcome Back
          </h1>
          <p className="text-center text-slate-600 mb-8">
            Sign in to your account
          </p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
