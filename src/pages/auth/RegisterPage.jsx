import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  Phone,
  Building,
  Home,
  Users,
  Hotel,
  Eye,
  EyeOff,
  CheckCircle,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuthContext } from '@/context/AuthContext';
import { API_URL } from '@/config/api';

const ROLE_CONFIG = {
  tenant: {
    label: 'Tenant',
    description: 'Looking for a place to rent',
    icon: Home,
    color: 'bg-blue-500',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-700',
  },
  landlord: {
    label: 'Landlord',
    description: 'List your properties',
    icon: Building,
    color: 'bg-green-500',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    textColor: 'text-green-700',
  },
  agent: {
    label: 'Real Estate Agent',
    description: 'Manage multiple properties',
    icon: Users,
    color: 'bg-purple-500',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-700',
  },
  hotel: {
    label: 'Hotel/Apartment Owner',
    description: 'Short-term stays & rentals',
    icon: Hotel,
    color: 'bg-orange-500',
    bgColor: 'bg-orange-50',
    borderColor: 'border-orange-200',
    textColor: 'text-orange-700',
  },
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuthContext();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'tenant',
    // landlord/agent/hotel
    companyName: '',
    idNumber: '',
    // tenant-only
    dateOfBirth: '',
    nationalId: '',
    occupation: '',
    monthlyIncome: '',
  });

  const getRoleSpecificFields = () => {
    switch (formData.role) {
      case 'tenant':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) =>
                    setFormData({ ...formData, dateOfBirth: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  National ID
                </label>
                <input
                  type="text"
                  value={formData.nationalId}
                  onChange={(e) =>
                    setFormData({ ...formData, nationalId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                  placeholder="e.g., 12345678"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Occupation
                </label>
                <input
                  type="text"
                  value={formData.occupation}
                  onChange={(e) =>
                    setFormData({ ...formData, occupation: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                  placeholder="e.g., Engineer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monthly Income (KES)
                </label>
                <input
                  type="number"
                  value={formData.monthlyIncome}
                  onChange={(e) =>
                    setFormData({ ...formData, monthlyIncome: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                  placeholder="e.g., 50000"
                />
              </div>
            </div>
          </div>
        );

      case 'landlord':
      case 'agent':
      case 'hotel':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {formData.role === 'agent'
                  ? 'Agency Name'
                  : formData.role === 'hotel'
                  ? 'Hotel Name'
                  : 'Company/Business Name'}
              </label>
              <div className="relative">
                <Building
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) =>
                    setFormData({ ...formData, companyName: e.target.value })
                  }
                  className="w-full pl-10 pr-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                  placeholder={
                    formData.role === 'agent'
                      ? 'e.g., Meru Realty Ltd'
                      : 'e.g., Meru Heights Hotel'
                  }
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {formData.role === 'agent'
                  ? 'License Number'
                  : formData.role === 'hotel'
                  ? 'Hotel License Number'
                  : 'Tax ID / Business License'}
              </label>
              <input
                type="text"
                value={formData.idNumber}
                onChange={(e) =>
                  setFormData({ ...formData, idNumber: e.target.value })
                }
                className="w-full px-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                placeholder="Enter your registration number"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error('Please enter your full name');
      return false;
    }
    if (!formData.email.trim()) {
      toast.error('Please enter your email address');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    if (!formData.phone.trim()) {
      toast.error('Please enter your phone number');
      return false;
    }
    if (
      !/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(
        formData.phone
      )
    ) {
      toast.error('Please enter a valid phone number');
      return false;
    }
    if (!formData.password) {
      toast.error('Please enter a password');
      return false;
    }
    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return false;
    }
    if (!agreedToTerms) {
      toast.error('Please agree to the terms and conditions');
      return false;
    }

    if (formData.role === 'tenant') {
      if (!formData.nationalId.trim()) {
        toast.error('Please enter your National ID');
        return false;
      }
    }

    if (['landlord', 'agent', 'hotel'].includes(formData.role)) {
      if (!formData.companyName.trim()) {
        toast.error(
          `Please enter your ${
            formData.role === 'agent'
              ? 'agency'
              : formData.role === 'hotel'
              ? 'hotel'
              : 'company'
          } name`
        );
        return false;
      }
      if (!formData.idNumber.trim()) {
        toast.error(
          `Please enter your ${
            formData.role === 'agent' ? 'license' : 'registration'
          } number`
        );
        return false;
      }
    }

    return true;
  };

  const buildPayload = () => {
    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      password_confirmation: formData.confirmPassword,
      role: formData.role,
    };

    if (formData.role === 'tenant') {
      payload.date_of_birth = formData.dateOfBirth || null;
      payload.national_id = formData.nationalId;
      payload.occupation = formData.occupation || null;
      payload.monthly_income = formData.monthlyIncome
        ? Number(formData.monthlyIncome)
        : null;
    }

    if (formData.role === 'landlord') {
      payload.company_name = formData.companyName;
      payload.tax_id = formData.idNumber;
      payload.business_license = formData.idNumber;
    }

    if (formData.role === 'agent') {
      payload.agency_name = formData.companyName;
      payload.license_number = formData.idNumber;
    }

    if (formData.role === 'hotel') {
      payload.hotel_name = formData.companyName;
      payload.hotel_license = formData.idNumber;
    }

    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });

      const data = await response.json();

      if (!response.ok) {
        // Surface first validation error if present
        if (data.errors) {
          const firstError = Object.values(data.errors)[0][0];
          throw new Error(firstError || data.message || 'Registration failed');
        }
        throw new Error(data.message || 'Registration failed');
      }

      if (data.is_approved) {
        // Tenant: auto-approved, log them in immediately
        await login({ email: formData.email, password: formData.password });
        toast.success(`Welcome to KaaMeru, ${formData.name}!`);
        navigate('/dashboard');
      } else {
        toast.success(
          data.message || 'Registration submitted. Please wait for approval.'
        );
        navigate('/login');
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const RoleCard = ({ roleId, config }) => {
    const Icon = config.icon;
    const isSelected = formData.role === roleId;

    return (
      <button
        type="button"
        onClick={() => setFormData({ ...formData, role: roleId })}
        className={`p-4 rounded-xl border-2 transition-all text-left ${
          isSelected
            ? `${config.bgColor} ${config.borderColor} shadow-md`
            : 'border-cream-200 hover:border-cream-300 bg-white'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${config.color} text-white`}>
            <Icon size={20} />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h3
                className={`font-semibold ${
                  isSelected ? config.textColor : 'text-gray-800'
                }`}
              >
                {config.label}
              </h3>
              {isSelected && (
                <CheckCircle size={18} className={config.textColor} />
              )}
            </div>
            <p className="text-sm text-gray-500 mt-1">{config.description}</p>
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-cream-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-forest-600 to-forest-700 px-8 py-6 text-white">
            <h1 className="text-2xl font-bold">Create Your Account</h1>
            <p className="text-cream-200 mt-1">
              Join the KaaMeru community today
            </p>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  I want to join as a
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(ROLE_CONFIG).map(([roleId, config]) => (
                    <RoleCard key={roleId} roleId={roleId} config={config} />
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-gray-800 border-b border-cream-200 pb-2">
                  Personal Information
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                      size={18}
                    />
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full pl-10 pr-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={18}
                      />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="w-full pl-10 pr-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={18}
                      />
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        className="w-full pl-10 pr-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                        placeholder="+254 712 345 678"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {getRoleSpecificFields()}

              <div className="space-y-4">
                <h3 className="font-semibold text-gray-800 border-b border-cream-200 pb-2">
                  Security
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={18}
                      />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        className="w-full pl-10 pr-10 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Minimum 8 characters
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock
                        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        size={18}
                      />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={formData.confirmPassword}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            confirmPassword: e.target.value,
                          })
                        }
                        className="w-full pl-10 pr-10 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-1 rounded border-cream-300 text-forest-600 focus:ring-forest-500"
                />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  I agree to the{' '}
                  <Link to="/terms" className="text-forest-600 hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link
                    to="/privacy"
                    className="text-forest-600 hover:underline"
                  >
                    Privacy Policy
                  </Link>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-forest-600 to-forest-700 text-white rounded-lg hover:from-forest-700 hover:to-forest-800 transition-all disabled:opacity-50 font-semibold"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating account...
                  </div>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-forest-600 font-semibold hover:text-forest-700"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
