import React, { useState } from "react";
import { Eye, EyeOff, Loader2, ShieldCheck, ArrowRight } from "lucide-react";
import { LoginApi } from "../AllApis/api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [data, setData] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };
  const navigate =  useNavigate()
  const handleSubmit = (e) => {
  e.preventDefault();
  setLoading(true);

  LoginApi(data)
    .then((res) => {
      toast.success("Login successful!");
      sessionStorage.setItem("token", res.data.token);
      setLoading(false);
      res.data.user.is_superuser ? navigate('/admin') : navigate("/user");
    })
    .catch((err) => {
      // Safely check for the error message sent by Django
      const errorMessage = 
        err.response?.data?.error || 
        "An error occurred. Please try again.";

      // If the error is a dictionary (like {'non_field_errors': [...]}), 
      // extract the message
      if (typeof errorMessage === 'object') {
        const firstError = Object.values(errorMessage)[0];
        toast.error(Array.isArray(firstError) ? firstError[0] : firstError);
      } else {
        toast.error(errorMessage);
      }
      setLoading(false);
    });
};

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 font-sans">
      <div className="flex w-full max-w-4xl bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-100">
        
        {/* Left Side: Visual/Brand */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-orange-500 to-orange-600 p-12 flex-col justify-between text-white">
          <div>
            <div className="flex items-center gap-2 mb-8">
              <ShieldCheck size={32} strokeWidth={2.5} />
              <span className="text-2xl font-bold tracking-tight">SmartRation</span>
            </div>
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Secure access to your household supplies.
            </h1>
            <p className="text-orange-100 text-lg">
              Manage your rations, track distributions, and stay updated with real-time notifications.
            </p>
          </div>
          <div className="bg-orange-400/20 p-6 rounded-2xl backdrop-blur-md border border-white/10">
            <p className="text-sm italic opacity-90">
              "Ensuring transparency and efficiency in every grain distributed."
            </p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full md:w-1/2 p-8 md:p-14 flex flex-col justify-center">
          <div className="mb-10">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Welcome Back</h2>
            <p className="text-slate-500 text-sm">Please enter your credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username Field */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">Account Identifier</label>
              <input
                type="text"
                name="username"
                required
                placeholder="Email "
                onChange={handleChange}
                className="w-full px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-slate-50/50 transition-all outline-none"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  placeholder="password "
                  onChange={handleChange}
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 bg-slate-50/50 transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {/* Forgot Password Link */}
              <div className="flex justify-end pr-1">
                <a href="/forgotpassword" size="sm" className="text-xs font-bold text-orange-600 hover:text-orange-700 transition underline-offset-4 hover:underline">
                  Forgot Password?
                </a>
              </div>
            </div>

            {/* Gradient Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-orange-200 disabled:opacity-70 disabled:cursor-not-allowed mt-6"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
      
        </div>
      </div>
    </div>
  );
};

export default Login;