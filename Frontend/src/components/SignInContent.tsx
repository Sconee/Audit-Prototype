import { useState } from "react";
import { Eye, EyeOff, LogIn, Mail, Lock } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import Logo1 from "../imports/Logo";
import { authAPI } from "../services/api"; // ADD THIS

interface SignInContentProps {
  onSignInSuccess: () => void;
  onSwitchToSignUp: () => void;
}

export function SignInContent({ onSignInSuccess, onSwitchToSignUp }: SignInContentProps) {
  const [formData, setFormData] = useState({
    emailOrUsername: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // ADD THIS

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.emailOrUsername.trim()) {
      newErrors.emailOrUsername = "Email or username is required";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // REPLACE THIS FUNCTION
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setErrors({}); // Clear previous errors

    try {
      // Call your FastAPI backend
      const response = await authAPI.login(
        formData.emailOrUsername,
        formData.password
      );

      // Save token and user info
      localStorage.setItem('token', response.access_token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Store remember me preference
      if (formData.rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      }

      console.log('Login successful:', response.user);
      
      // Call success callback
      onSignInSuccess();

    } catch (error: any) {
      console.error('Login error:', error);
      
      // Handle different error types
      if (error.response) {
        // Server responded with error
        const errorMessage = error.response.data?.detail || 'Login failed';
        setErrors({ 
          general: errorMessage 
        });
      } else if (error.request) {
        // Request made but no response (backend not running)
        setErrors({ 
          general: 'Cannot connect to server. Please make sure the backend is running.' 
        });
      } else {
        // Something else went wrong
        setErrors({ 
          general: 'An unexpected error occurred. Please try again.' 
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (typeof value === "string" && errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
    // In a real app, this would send a password reset email
    setTimeout(() => {
      alert("Password reset link has been sent to your email!");
      setShowForgotPassword(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#1a0a1f] via-[#8b5a9e] to-[#c8a2d0]">
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-[#c8a2d0] rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-[#8b5a9e] rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-[#d8b5e0] rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 md:p-8">
        {/* Sign In Card */}
        <div className="w-full max-w-md">
          {/* Logo Section */}
          <div className="text-center mb-8">
            <div className="mx-auto h-40 w-full max-w-[300px]">
              <Logo1 showText={true} />
            </div>
            <p className="font-[family-name:var(--font-secondary)] text-white/80 mt-8">
              Welcome back! Please sign in to continue
            </p>
          </div>

          {/* Form Card */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 sm:p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* General Error Message - ADD THIS */}
              {errors.general && (
                <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50">
                  <p className="text-red-200 text-sm text-center">{errors.general}</p>
                </div>
              )}

              {/* Email/Username */}
              <div className="space-y-2">
                <Label htmlFor="emailOrUsername" className="text-white flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email / Username
                </Label>
                <Input
                  id="emailOrUsername"
                  type="text"
                  placeholder="Enter your email or username"
                  value={formData.emailOrUsername}
                  onChange={(e) => handleInputChange("emailOrUsername", e.target.value)}
                  disabled={isLoading}
                  className="bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:bg-white/25 focus:border-[#c8a2d0]"
                />
                {errors.emailOrUsername && (
                  <p className="text-red-300 text-sm">{errors.emailOrUsername}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-white flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    disabled={isLoading}
                    className="bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:bg-white/25 focus:border-[#c8a2d0] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-300 text-sm">{errors.password}</p>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rememberMe"
                  checked={formData.rememberMe}
                  onCheckedChange={(checked) => 
                    handleInputChange("rememberMe", checked as boolean)
                  }
                  disabled={isLoading}
                  className="border-white/30 data-[state=checked]:bg-[#c8a2d0] data-[state=checked]:border-[#c8a2d0]"
                />
                <label
                  htmlFor="rememberMe"
                  className="text-white/90 font-[family-name:var(--font-secondary)] cursor-pointer select-none"
                >
                  Do you remember me
                </label>
              </div>

              {/* Login Button - UPDATED */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#1a0a1f] hover:bg-[#1a0a1f]/90 text-white border border-white/20 mt-6 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <LogIn className="w-4 h-4" />
                {isLoading ? "Signing In..." : "Log In"}
              </Button>

              {/* Forgot Password Button */}
              <Button
                type="button"
                onClick={handleForgotPassword}
                disabled={showForgotPassword || isLoading}
                className="w-full bg-white/10 hover:bg-white/20 text-white border border-white/20"
              >
                {showForgotPassword ? "Sending..." : "Forgot Password"}
              </Button>
            </form>

            {/* Sign Up Link */}
            <div className="mt-6 text-center">
              <p className="text-white/90 font-[family-name:var(--font-secondary)]">
                New to Hakikisha?{" "}
                <button
                  type="button"
                  onClick={onSwitchToSignUp}
                  disabled={isLoading}
                  className="text-[#d8b5e0] hover:text-white underline disabled:opacity-50"
                >
                  Sign Up Here
                </button>
              </p>
            </div>
          </div>

          {/* Footer Info */}
          <div className="mt-8 text-center">
            <p className="text-white/60 font-[family-name:var(--font-secondary)] text-sm">
              Secure audit management system
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}