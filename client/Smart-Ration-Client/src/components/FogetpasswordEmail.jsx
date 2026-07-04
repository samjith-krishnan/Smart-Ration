import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { ShieldCheck, Mail, Loader2, Lock, CheckCircle, XCircle, Eye, EyeOff, ChevronLeft } from "lucide-react";
import { toast } from "react-toastify";
import { ChangePassword, SendOtp, VarifyOtp } from "../AllApis/api";

// Reusable Input Component
const AuthInput = ({ icon: Icon, rightIcon, ...props }) => (
  <div className="relative mt-1">
    {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />}
    <input
      {...props}
      className={`w-full ${Icon ? "pl-10" : "px-4"} ${rightIcon ? "pr-10" : "pr-4"} py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-300 transition-all duration-200 bg-gray-50/50 focus:bg-white`}
    />
    {rightIcon && <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightIcon}</div>}
  </div>
);

export default function ForgetPasswordEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const passedEmail = location.state?.email || "";

  const [step, setStep] = useState("email");
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState({ new: false, confirm: false });
  const [email, setEmail] = useState(passedEmail);
  const [otp, setOtp] = useState(new Array(4).fill(""));
  const [errors, setErrors] = useState({});
  const [passwords, setPasswords] = useState({ new: "", confirm: "" });
  
  const inputRefs = useRef([]);

  const maskEmail = (str) => {
    if (!str || !str.includes("@")) return "";
    const [name, domain] = str.split("@");
    return `${name[0]}${"*".repeat(3)}@${domain}`;
  };

  // --- Actions ---
  const handleAction = async (e, actionFn, nextStep, successMsg) => {
    e?.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const payload = 
        step === "email" ? { email } : 
        step === "otp" ? { email, otp: otp.join("") } : 
        { email, new_password: passwords.new, otp: otp.join("") };

      await actionFn(payload);
      toast.success(successMsg);
      setStep(nextStep);
    } catch (err) {
      const msg = err.response?.data?.message || "Something went wrong";
      setErrors({ [step]: msg });
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // --- OTP Logic ---
  const handleOtpChange = (index, val) => {
    if (!/^\d?$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    if (val && index < 3) inputRefs.current[index + 1].focus();
  };

  const onKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50/30 p-6">
      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl border border-orange-50 p-8 transition-all">
        
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <img src="/images/ration-logo.png" alt="Logo" className="w-16 h-16 object-contain mb-4" />
          <h1 className="text-2xl font-bold text-gray-800">Smart Ration</h1>
          <p className="text-sm text-gray-500">Secure Account Recovery</p>
        </div>

        {/* STEP 1: EMAIL */}
        {step === "email" && (
          <form onSubmit={(e) => handleAction(e, SendOtp, "otp", "OTP sent successfully!")} className="space-y-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">Enter your registered email to receive a code.</p>
              {passedEmail && <p className="text-xs font-semibold text-orange-600 mt-1">{maskEmail(passedEmail)}</p>}
            </div>
            <AuthInput
              icon={Mail}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
            <SubmitButton loading={loading} text="Send Verification Code" />
          </form>
        )}

        {/* STEP 2: OTP */}
        {step === "otp" && (
          <form onSubmit={(e) => handleAction(e, VarifyOtp, "reset", "OTP verified!")} className="space-y-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">Enter the 4-digit code sent to</p>
              <p className="text-xs font-bold text-gray-800">{email}</p>
            </div>
            <div className="flex justify-center gap-4">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputRefs.current[i] = el)}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onKeyDown={(e) => onKeyDown(i, e)}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  className="w-14 h-14 text-center text-xl font-bold border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-400 outline-none transition-all bg-gray-50"
                />
              ))}
            </div>
            {errors.otp && <ErrorMsg msg={errors.otp} />}
            <SubmitButton loading={loading} text="Verify Code" />
            <button type="button" onClick={() => setStep("email")} className="w-full text-xs text-gray-400 hover:text-orange-600 transition-colors">
              Change Email Address
            </button>
          </form>
        )}

        {/* STEP 3: RESET */}
        {step === "reset" && (
          <form onSubmit={(e) => {
            if (passwords.new !== passwords.confirm) return setErrors({ reset: "Passwords match error" });
            handleAction(e, ChangePassword, "done", "Password changed!");
          }} className="space-y-5">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">New Password</label>
              <AuthInput
                icon={Lock}
                type={showPw.new ? "text" : "password"}
                value={passwords.new}
                onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                placeholder="••••••••"
                rightIcon={
                  <button type="button" onClick={() => setShowPw({...showPw, new: !showPw.new})}>
                    {showPw.new ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Confirm Password</label>
              <AuthInput
                icon={Lock}
                type={showPw.confirm ? "text" : "password"}
                value={passwords.confirm}
                onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                placeholder="••••••••"
                rightIcon={
                  <button type="button" onClick={() => setShowPw({...showPw, confirm: !showPw.confirm})}>
                    {showPw.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />
            </div>
            {errors.reset && <ErrorMsg msg={errors.reset} />}
            <SubmitButton loading={loading} text="Update Password" />
          </form>
        )}

        {/* STEP 4: DONE */}
        {step === "done" && (
          <div className="text-center py-4 space-y-6">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-50 rounded-full">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">Success!</h2>
              <p className="text-sm text-gray-500 mt-2">Your password has been updated.</p>
            </div>
            <Link to="/login" className="block w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-all">
              Back to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

// Internal Helper Components
const SubmitButton = ({ loading, text }) => (
  <button
    type="submit"
    disabled={loading}
    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-orange-200 hover:shadow-orange-300 transition-all active:scale-[0.98] disabled:opacity-70"
  >
    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : text}
  </button>
);

const ErrorMsg = ({ msg }) => (
  <div className="flex items-center gap-2 text-red-500 bg-red-50 p-3 rounded-lg text-xs font-semibold">
    <XCircle size={14} /> {msg}
  </div>
);