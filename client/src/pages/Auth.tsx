import { useState, useEffect } from 'react';
import { Mail, Lock, User, Phone, Eye, EyeOff, Loader2, Chrome, Mail as MailIcon, HelpCircle } from 'lucide-react';
import { useLocation } from 'wouter';
import { getLoginUrl } from '@/const';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/_core/hooks/useAuth';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  // Login form
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  // Signup form
  const [signupForm, setSignupForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [rememberMe, setRememberMe] = useState(false);

  // Load saved credentials
  useEffect(() => {
    const saved = localStorage.getItem('projoker_login');
    if (saved) {
      try {
        const { email, password } = JSON.parse(saved);
        setLoginForm({ email, password });
        setRememberMe(true);
      } catch (e) {
        console.error('Failed to load saved credentials');
      }
    }
  }, []);

  // Validate login form
  const validateLogin = () => {
    const newErrors: Record<string, string> = {};
    if (!loginForm.email) newErrors.email = 'البريد الإلكتروني مطلوب';
    if (!loginForm.password) newErrors.password = 'كلمة المرور مطلوبة';
    if (loginForm.email && !loginForm.email.includes('@')) newErrors.email = 'البريد الإلكتروني غير صحيح';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate signup form
  const validateSignup = () => {
    const newErrors: Record<string, string> = {};
    if (!signupForm.firstName) newErrors.firstName = 'الاسم الأول مطلوب';
    if (!signupForm.lastName) newErrors.lastName = 'الاسم الأخير مطلوب';
    if (!signupForm.email) newErrors.email = 'البريد الإلكتروني مطلوب';
    if (!signupForm.phone) newErrors.phone = 'رقم الهاتف مطلوب';
    if (!signupForm.password) newErrors.password = 'كلمة المرور مطلوبة';
    if (!signupForm.confirmPassword) newErrors.confirmPassword = 'تأكيد كلمة المرور مطلوب';
    if (signupForm.password !== signupForm.confirmPassword) newErrors.confirmPassword = 'كلمات المرور غير متطابقة';
    if (signupForm.password.length < 6) newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    if (signupForm.email && !signupForm.email.includes('@')) newErrors.email = 'البريد الإلكتروني غير صحيح';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLogin()) return;

    setLoading(true);
    try {
      // Save credentials if remember me is checked
      if (rememberMe) {
        localStorage.setItem('projoker_login', JSON.stringify({
          email: loginForm.email,
          password: loginForm.password,
        }));
      } else {
        localStorage.removeItem('projoker_login');
      }

      // Simulate login - in real app, call API
      console.log('Login:', loginForm);
      // Redirect to home after login
      setTimeout(() => {
        setLocation('/');
      }, 1000);
    } catch (error) {
      console.error('Login failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSignup()) return;

    setLoading(true);
    try {
      // Simulate signup - in real app, call API
      console.log('Signup:', signupForm);
      // Redirect to home after signup
      setTimeout(() => {
        setLocation('/');
      }, 1000);
    } catch (error) {
      console.error('Signup failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Redirect to Google OAuth
    window.location.href = getLoginUrl();
  };

  const handleHotmailLogin = () => {
    // Redirect to Microsoft OAuth
    window.location.href = getLoginUrl();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-purple-900 flex items-center justify-center p-4">
      {/* Background animated elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-red-600/20 rounded-full blur-3xl animate-pulse"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">برو جوكر</h1>
          <p className="text-purple-300">مكتبة الأوامر الذكية</p>
        </div>

        {/* Auth Card */}
        <div className="bg-gray-900/80 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-8 shadow-2xl">
          {/* Tabs */}
          <div className="flex gap-4 mb-8">
            <button
              onClick={() => {
                setIsLogin(true);
                setErrors({});
              }}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                isLogin
                  ? 'bg-gradient-to-r from-purple-600 to-red-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              onClick={() => {
                setIsLogin(false);
                setErrors({});
              }}
              className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                !isLogin
                  ? 'bg-gradient-to-r from-purple-600 to-red-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              إنشاء حساب
            </button>
          </div>

          {/* Login Form */}
          {isLogin ? (
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="block text-sm font-medium text-gray-300">البريد الإلكتروني</label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-gray-800 text-gray-200 border border-purple-500">
                      أدخل بريدك الإلكتروني الصحيح لتسجيل الدخول
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500"
                  />
                </div>
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="block text-sm font-medium text-gray-300">كلمة المرور</label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-gray-800 text-gray-200 border border-purple-500">
                      أدخل كلمة المرور التي استخدمتها عند التسجيل
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="pl-10 pr-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-200"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>

              {/* Remember Me */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 bg-gray-800 border border-gray-700 rounded cursor-pointer accent-purple-600"
                />
                <label htmlFor="rememberMe" className="text-sm text-gray-400 cursor-pointer hover:text-gray-300">
                  تذكر بيانات الدخول
                </label>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-red-600 hover:from-purple-700 hover:to-red-700 text-white font-semibold py-3 rounded-lg transition-all mt-6"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'تسجيل الدخول'}
              </Button>
            </form>
          ) : (
            /* Signup Form */
            <form onSubmit={handleSignup} className="space-y-4">
              {/* First Name */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="block text-sm font-medium text-gray-300">الاسم الأول</label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-gray-800 text-gray-200 border border-purple-500">
                      أدخل اسمك الأول كما يظهر في الوثائق الرسمية
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
                  <Input
                    type="text"
                    placeholder="أحمد"
                    value={signupForm.firstName}
                    onChange={(e) => setSignupForm({ ...signupForm, firstName: e.target.value })}
                    className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500"
                  />
                </div>
                {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
              </div>

              {/* Last Name */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="block text-sm font-medium text-gray-300">الاسم الأخير</label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-gray-800 text-gray-200 border border-purple-500">
                      أدخل اسمك الأخير كما يظهر في الوثائق الرسمية
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
                  <Input
                    type="text"
                    placeholder="محمد"
                    value={signupForm.lastName}
                    onChange={(e) => setSignupForm({ ...signupForm, lastName: e.target.value })}
                    className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500"
                  />
                </div>
                {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
              </div>

              {/* Email */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="block text-sm font-medium text-gray-300">البريد الإلكتروني</label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-gray-800 text-gray-200 border border-purple-500">
                      أدخل بريدك الإلكتروني الصحيح لتلقي الإشعارات والتحديثات
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500"
                  />
                </div>
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              </div>

              {/* Phone */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="block text-sm font-medium text-gray-300">رقم الهاتف</label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-gray-800 text-gray-200 border border-purple-500">
                      أدخل رقم هاتفك المحمول للتحقق والدعم الفني
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
                  <Input
                    type="tel"
                    placeholder="+20 123 456 7890"
                    value={signupForm.phone}
                    onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                    className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500"
                  />
                </div>
                {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="block text-sm font-medium text-gray-300">كلمة المرور</label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-gray-800 text-gray-200 border border-purple-500">
                      استخدم كلمة مرور قوية بحد أدنى 6 أحرف
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={signupForm.password}
                    onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                    className="pl-10 pr-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-200"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="block text-sm font-medium text-gray-300">تأكيد كلمة المرور</label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="bg-gray-800 text-gray-200 border border-purple-500">
                      أعد إدخال كلمة المرور للتأكد من صحتها
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={signupForm.confirmPassword}
                    onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                    className="pl-10 pr-10 bg-gray-800 border-gray-700 text-white placeholder-gray-500 focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-200"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
              </div>

              {/* Signup Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-red-600 hover:from-purple-700 hover:to-red-700 text-white font-semibold py-3 rounded-lg transition-all mt-6"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'إنشاء حساب'}
              </Button>
            </form>
          )}

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-900 text-gray-400">أو</span>
            </div>
          </div>

          {/* OAuth Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 px-4 rounded-lg transition-all border border-gray-700 hover:border-purple-500"
            >
              <Chrome className="w-5 h-5" />
              تسجيل الدخول عبر Google
            </button>
            <button
              onClick={handleHotmailLogin}
              className="w-full flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 px-4 rounded-lg transition-all border border-gray-700 hover:border-purple-500"
            >
              <MailIcon className="w-5 h-5" />
              تسجيل الدخول عبر Hotmail
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-6">
          © 2026 Pro Joker. جميع الحقوق محفوظة.
        </p>
      </div>
    </div>
  );
}
