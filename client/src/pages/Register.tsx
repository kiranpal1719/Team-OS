import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import GoogleAuthButton from "../components/GoogleAuthButton";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { useRegister } from "../hooks/useAuth";
import { getErrorMessage } from "../lib/api";

export default function Register() {
  const navigate = useNavigate();
  const register = useRegister();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    register.mutate(
      { name, email, password },
      { onSuccess: () => navigate("/workspaces") }
    );
  };

  return (
    <AuthLayout
      title="Naya account banao"
      subtitle="Apni team ke workspaces aur sprints manage karo."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Naam"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tumhara naam"
          required
          autoComplete="name"
        />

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
          placeholder="Kam se kam 6 characters"
          required
          minLength={6}
          autoComplete="new-password"
        />

        {register.isError && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600 sm:text-sm">
            {getErrorMessage(register.error)}
          </p>
        )}

        <Button type="submit" loading={register.isPending} className="w-full">
          Create Account
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200/80" />
        <span className="text-xs font-medium text-slate-400">ya</span>
        <div className="h-px flex-1 bg-slate-200/80" />
      </div>

      <GoogleAuthButton text="signup_with" />

      <p className="mt-5 text-center text-xs text-slate-500 sm:text-sm">
        Pehle se account hai?{" "}
        <Link
          to="/login"
          className="font-semibold text-indigo-600 hover:underline"
        >
          Sign in karo
        </Link>
      </p>
    </AuthLayout>
  );
}
