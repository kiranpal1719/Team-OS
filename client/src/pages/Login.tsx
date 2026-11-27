import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import GoogleAuthButton from "../components/GoogleAuthButton";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { useLogin } from "../hooks/useAuth";
import { getErrorMessage } from "../lib/api";

export default function Login() {
  const navigate = useNavigate();
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    login.mutate(
      { email, password },
      { onSuccess: () => navigate("/workspaces") }
    );
  };

  return (
    <AuthLayout
      title="Wapas aao"
      subtitle="Apne SprintNest account me sign in karo."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          autoComplete="email"
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          autoComplete="current-password"
        />

        {login.isError && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600 sm:text-sm">
            {getErrorMessage(login.error)}
          </p>
        )}

        <Button type="submit" loading={login.isPending} className="w-full">
          Sign In
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200/80" />
        <span className="text-xs font-medium text-slate-400">ya</span>
        <div className="h-px flex-1 bg-slate-200/80" />
      </div>

      <GoogleAuthButton text="continue_with" />

      <p className="mt-5 text-center text-xs text-slate-500 sm:text-sm">
        Naya account chahiye?{" "}
        <Link
          to="/register"
          className="font-semibold text-indigo-600 hover:underline"
        >
          Register karo
        </Link>
      </p>
    </AuthLayout>
  );
}
