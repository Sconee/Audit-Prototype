import { useState } from "react";
import { Eye, EyeOff, UserPlus, Mail, Building2, Shield, Lock } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import Logo1 from "../imports/Logo";

interface SignUpContentProps {
  onSignUpSuccess: () => void;
  onSwitchToSignIn?: () => void;
}

export function SignUpContent({ onSignUpSuccess, onSwitchToSignIn }: SignUpContentProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    emailOrPhone: "",
    department: "",
    role: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!formData.emailOrPhone.trim()) {
      newErrors.emailOrPhone = "Email or phone number is required";
    } else if (
      !formData.emailOrPhone.includes("@") &&
      !/^\d{10,}$/.test(formData.emailOrPhone.replace(/\s/g, ""))
    ) {
      newErrors.emailOrPhone = "Please enter a valid email or phone number";
    }

    if (!formData.department.trim()) {
      newErrors.department = "Department is required";
    }

    if (!formData.role) {
      newErrors.role = "Role is required";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      console.log("Sign up data:", formData);
      // Simulate successful sign up
      setTimeout(() => {
        onSignUpSuccess();
      }, 500);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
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
        {/* Sign Up Card */}
        <div className="w-full max-w-md">
          {/* Logo Section */}
          <div className="text-center mb-8">
            <div className="mx-auto h-40 w-full max-w-[300px]">
              <Logo1 showText={true} />
            </div>
            <p className="font-[family-name:var(--font-secondary)] text-white/80 mt-8">
              Create your account to get started
            </p>
          </div>

          {/* Form Card */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 sm:p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-white flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  Full name
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange("fullName", e.target.value)}
                  className="bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:bg-white/25 focus:border-[#c8a2d0]"
                />
                {errors.fullName && (
                  <p className="text-red-300 text-sm">{errors.fullName}</p>
                )}
              </div>

              {/* Email/Phone */}
              <div className="space-y-2">
                <Label htmlFor="emailOrPhone" className="text-white flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email / Phone No
                </Label>
                <Input
                  id="emailOrPhone"
                  type="text"
                  placeholder="Enter your email or phone number"
                  value={formData.emailOrPhone}
                  onChange={(e) => handleInputChange("emailOrPhone", e.target.value)}
                  className="bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:bg-white/25 focus:border-[#c8a2d0]"
                />
                {errors.emailOrPhone && (
                  <p className="text-red-300 text-sm">{errors.emailOrPhone}</p>
                )}
              </div>

              {/* Department */}
              <div className="space-y-2">
                <Label htmlFor="department" className="text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Department
                </Label>
                <Input
                  id="department"
                  type="text"
                  placeholder="Enter your department"
                  value={formData.department}
                  onChange={(e) => handleInputChange("department", e.target.value)}
                  className="bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:bg-white/25 focus:border-[#c8a2d0]"
                />
                {errors.department && (
                  <p className="text-red-300 text-sm">{errors.department}</p>
                )}
              </div>

              {/* Role */}
              <div className="space-y-2">
                <Label htmlFor="role" className="text-white flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Role
                </Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => handleInputChange("role", value)}
                >
                  <SelectTrigger 
                    id="role"
                    className="bg-white/20 border-white/30 text-white focus:bg-white/25 focus:border-[#c8a2d0]"
                  >
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a0a1f] border-white/30">
                    <SelectItem value="admin" className="text-white hover:bg-white/10">
                      Admin
                    </SelectItem>
                    <SelectItem value="internal-auditor" className="text-white hover:bg-white/10">
                      Internal Auditor
                    </SelectItem>
                    <SelectItem value="external-auditor" className="text-white hover:bg-white/10">
                      External Auditor
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.role && (
                  <p className="text-red-300 text-sm">{errors.role}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-white flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  New Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    className="bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:bg-white/25 focus:border-[#c8a2d0] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-300 text-sm">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-white flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Confirm Password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                    className="bg-white/20 border-white/30 text-white placeholder:text-white/50 focus:bg-white/25 focus:border-[#c8a2d0] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-300 text-sm">{errors.confirmPassword}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-[#1a0a1f] hover:bg-[#1a0a1f]/90 text-white border border-white/20 mt-6"
              >
                Create Account
              </Button>
            </form>

            {/* Login Link */}
            <div className="mt-6 text-center">
              <p className="text-white/90 font-[family-name:var(--font-secondary)]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={onSwitchToSignIn || onSignUpSuccess}
                  className="text-[#d8b5e0] hover:text-white underline"
                >
                  Log In here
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
