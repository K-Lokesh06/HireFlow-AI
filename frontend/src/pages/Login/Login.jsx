
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../supabase";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";

export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      alert("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) throw error;

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, email, role")
        .eq("id", data.user.id)
        .single();

      if (profileError) {
        await supabase.auth.signOut();
        throw new Error("Could not load your account profile. Please contact support.");
      }

      const user = {
        id: profile.id,
        name: profile.full_name,
        email: profile.email,
        role: profile.role,
      };

      localStorage.setItem("user", JSON.stringify(user));

      alert("Login Successful!");

      const role = profile.role.toLowerCase().trim();

      if (role === "recruiter") {
        navigate("/dashboard");
      } else if (role === "candidate") {
        navigate("/candidate-dashboard");
      } else {
        await supabase.auth.signOut();
        localStorage.removeItem("user");
        alert("Unknown user role.");
      }

    } catch (error) {
      console.error("LOGIN ERROR:", error);
      alert(error.message || "Invalid Email or Password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-600/30 mb-4">
            <Sparkles size={30} className="text-white" />
          </div>

          <h1 className="text-3xl font-bold text-white">
            HireFlow AI
          </h1>

          <p className="text-slate-400 mt-2">
            AI-Powered Recruitment Platform
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">
              Welcome Back
            </h2>

            <p className="text-slate-400 mt-1">
              Login to continue to HireFlow AI
            </p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="mb-5">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={20}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  className="w-full bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 rounded-xl py-3 pl-11 pr-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={20}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 rounded-xl py-3 pl-11 pr-12 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  disabled={loading}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition shadow-lg shadow-indigo-600/20"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Logging in...</span>
                </div>
              ) : (
                "Login"
              )}
            </button>

          </form>

          <div className="text-center mt-6">
            <p className="text-slate-400 text-sm">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-indigo-400 hover:text-indigo-300 font-semibold transition"
              >
                Create Account
              </Link>
            </p>
          </div>

        </div>

        <p className="text-center text-slate-500 text-xs mt-6">
          © 2026 HireFlow AI. AI-Powered Recruitment.
        </p>

      </div>
    </div>
  );
}
