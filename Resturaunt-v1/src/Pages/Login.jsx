import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import AuthLayout from "./AuthLayout";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Login({ onLogin }) {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  async function handleLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not log in.");
      }

      onLogin(result.user);
      toast.success("Signed in.");
      const destination =
        result.user.role === "admin"
          ? "/admin"
          : result.user.role === "kitchen"
            ? "/kitchen"
            : "/order";
      const returnToCheckout =
        location.state?.from === "/checkout" && result.user.role === "customer";
      navigate(returnToCheckout ? "/checkout" : destination, { replace: true });
    } catch {
      toast.error("Could not sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome Back!"
      description="Sign in to your account."
    >
      <form className="mt-5 space-y-4" onSubmit={handleLogin}>
        <input
          type="email"
          id="login-email"
          name="email"
          autoComplete="email"
          required
          className="h-12 w-full rounded-full border border-gray-300 px-6 text-base text-gray-700 shadow focus:outline-none focus:ring-2 focus:ring-black"
          placeholder="Email"
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            name="password"
            autoComplete="current-password"
            required
            className="h-12 w-full rounded-full border border-gray-300 px-6 pr-14 text-base text-gray-700 shadow focus:outline-none focus:ring-2 focus:ring-black"
            placeholder="Password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
          >
            <i className={`fa-regular ${showPassword ? "fa-eye" : "fa-eye-slash"}`}></i>
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-full bg-black px-6 text-base font-bold text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Log In"}
        </button>
      </form>

      <div className="my-3 flex items-center gap-4 text-sm font-bold text-gray-500">
        <span className="h-px flex-1 bg-gray-300" />
        <span>OR</span>
        <span className="h-px flex-1 bg-gray-300" />
      </div>

      <Link
        to="/signup"
        state={location.state}
        className="flex h-12 w-full items-center justify-center rounded-full bg-black px-6 text-base font-bold text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
      >
        Sign Up
      </Link>
    </AuthLayout>
  );
}