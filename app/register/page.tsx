import RegisterForm from '@/components/auth/RegisterForm';

export const metadata = {
  title: 'Register - Skills & Volunteer Platform',
  description: 'Create your account and join our community',
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-center text-slate-900 mb-2">
            Join Our Platform
          </h1>
          <p className="text-center text-slate-600 mb-8">
            Create your account to get started
          </p>
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
