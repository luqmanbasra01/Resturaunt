import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { toast } from "sonner";
import AuthLayout from "./AuthLayout";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function postJson(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "The request could not be completed.");
  }

  return result;
}

export default function Signup() {
  const location = useLocation();
  const [step, setStep] = useState("signup");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignup(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const submittedEmail = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await postJson("/api/auth/signup", {
        name,
        email: submittedEmail,
        password,
      });
      setEmail(submittedEmail);
      toast.success("Verification code sent.");
      setStep("verify");
    } catch {
      toast.error("Could not start signup.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerify(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const code = String(formData.get("code") || "").trim();

    setIsSubmitting(true);
    try {
      await postJson("/api/auth/verify-email", { email, code });
      toast.success("Email verified.");
      setStep("verified");
    } catch {
      toast.error("Could not verify email.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResend() {
    setIsSubmitting(true);
    try {
      await postJson("/api/auth/resend-code", { email });
      toast.success("Verification code resent.");
    } catch {
      toast.error("Could not resend code.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title={
        step === "signup"
          ? "Create Your Account"
          : step === "verify"
            ? "Verify Your Email"
            : "Email Verified"
      }
      description={
        step === "signup"
          ? "Sign up to get started."
          : step === "verify"
            ? `Enter the 6-digit code sent to ${email}.`
            : "Your account is ready."
      }
    >
      {step === "signup" && (
        <form className="mt-3 space-y-1" onSubmit={handleSignup}>
          <input
            type="text"
            id="name"
            name="name"
            autoComplete="name"
            maxLength={100}
            required
            className="h-11 w-full rounded-full border border-gray-300 px-6 text-base text-gray-700 shadow focus:outline-none focus:ring-2 focus:ring-black"
            placeholder="Full name"
          />
          <input
            type="email"
            id="signup-email"
            name="email"
            autoComplete="email"
            maxLength={254}
            required
            className="h-11 w-full rounded-full border border-gray-300 px-6 text-base text-gray-700 shadow focus:outline-none focus:ring-2 focus:ring-black"
            placeholder="Email"
          />
          <div>
            <input
              type="password"
              id="signup-password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              className="h-11 w-full rounded-full border border-gray-300 px-6 text-base text-gray-700 shadow focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="Password"
            />
            <p className="mt-1 text-left text-xs text-gray-500">Use at least 8 characters.</p>
          </div>
          <input
            type="password"
            id="confirm-password"
            name="confirmPassword"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            className="h-11 w-full rounded-full border border-gray-300 px-6 text-base text-gray-700 shadow focus:outline-none focus:ring-2 focus:ring-black"
            placeholder="Confirm password"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full rounded-full bg-black px-6 text-base font-bold text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-60"
          >
            {isSubmitting ? "Sending code..." : "Sign Up"}
          </button>
        </form>
      )}

      {step === "verify" && (
        <div className="mt-5">
          <form className="space-y-3" onSubmit={handleVerify}>
            <input
              type="text"
              id="verification-code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              minLength={6}
              maxLength={6}
              required
              className="h-12 w-full rounded-full border border-gray-300 px-6 text-center text-lg tracking-[0.4em] text-gray-700 shadow focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="000000"
              aria-label="6-digit verification code"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-12 w-full rounded-full bg-black px-6 text-base font-bold text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-60"
            >
              {isSubmitting ? "Verifying..." : "Verify Email"}
            </button>
          </form>
          <button
            type="button"
            onClick={handleResend}
            disabled={isSubmitting}
            className="mt-3 text-sm font-bold text-gray-700 underline hover:text-black disabled:opacity-60"
          >
            Resend code
          </button>
        </div>
      )}

      {step === "verified" && (
        <div className="mt-5">
          <Link
            to="/login"
            state={location.state}
            className="flex h-12 w-full items-center justify-center rounded-full bg-black px-6 text-base font-bold text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            Go to Log In
          </Link>
        </div>
      )}

      {step !== "verified" && (
        <>
          <div className="my-1 flex items-center gap-4 text-sm font-bold text-gray-500">
            <span className="h-px flex-1 bg-gray-300" />
            <span>OR</span>
            <span className="h-px flex-1 bg-gray-300" />
          </div>
          <Link
            to="/login"
            state={location.state}
            className="flex h-12 w-full items-center justify-center rounded-full bg-black px-6 text-base font-bold text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            Log In
          </Link>
        </>
      )}
    </AuthLayout>
  );
}
