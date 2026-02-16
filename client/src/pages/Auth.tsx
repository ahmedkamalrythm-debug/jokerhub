import { useState, useEffect } from 'react';
import { Mail, Lock, User, Phone, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLocation } from 'wouter';
import { getLoginUrl } from '@/const';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/_core/hooks/useAuth';
import { FcGoogle } from 'react-icons/fc';
import { MdOutlineMailOutline } from 'react-icons/md';

interface SignUpFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
  rememberMe: boolean;
}

interface SignInFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

const tooltips = {
  ar: {
    firstName: 'أدخل اسمك الأول',
    lastName: 'أدخل اسمك الأخير',
    email: 'أدخل بريدك الإلكتروني الصحيح',
    phone: 'أدخل رقم هاتفك المحمول',
    password: 'اختر كلمة مرور قوية (8 أحرف على الأقل)',
    confirmPassword: 'تأكد من تطابق كلمة المرور',
    agreeToTerms: 'يجب الموافقة على شروط الخدمة',
    rememberMe: 'احفظ بيانات الدخول على هذا الجهاز',
  },
  en: {
    firstName: 'Enter your first name',
    lastName: 'Enter your last name',
    email: 'Enter your correct email address',
    phone: 'Enter your mobile number',
    password: 'Choose a strong password (at least 8 characters)',
    confirmPassword: 'Make sure the password matches',
    agreeToTerms: 'You must agree to the terms of service',
    rememberMe: 'Save login data on this device',
  },
};

const getPasswordStrength = (password: string) => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z\d]/.test(password)) score++;

  const levels = [
    { score: 0, label: '', color: 'bg-red-500' },
    { score: 1, label: 'ضعيفة / Weak', color: 'bg-red-500' },
    { score: 2, label: 'متوسطة / Medium', color: 'bg-yellow-500' },
    { score: 3, label: 'قوية / Strong', color: 'bg-blue-500' },
    { score: 4, label: 'قوية جداً / Very Strong', color: 'bg-green-500' },
  ];

  return levels[Math.min(score, 4)];
};

const PasswordStrengthIndicator = ({ password }: { password: string }) => {
  const strength = getPasswordStrength(password);
  if (!password) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-2"
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="flex-1 h-2 bg-gray-300 rounded-full overflow-hidden">
          <motion.div
            className={`h-full ${strength.color}`}
            initial={{ width: 0 }}
            animate={{ width: `${(strength.score / 5) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <span className="text-xs text-green-500 font-semibold">{strength.label}</span>
      </div>
    </motion.div>
  );
};

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const [signUpData, setSignUpData] = useState<SignUpFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
    rememberMe: false,
  });

  const [signInData, setSignInData] = useState<SignInFormData>({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailExists, setEmailExists] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('rememberMe');
    if (saved) {
      const data = JSON.parse(saved);
      setSignInData(data);
    }
  }, []);

  const checkEmailExists = (email: string) => {
    if (!email) return;
    setCheckingEmail(true);
    setTimeout(() => {
      setEmailExists(Math.random() > 0.7);
      setCheckingEmail(false);
    }, 500);
  };

  const handleSignUpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSignUpData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (name === 'email') {
      checkEmailExists(value);
    }
  };

  const handleSignInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSignInData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (signUpData.password !== signUpData.confirmPassword) {
      alert(language === 'ar' ? 'كلمات المرور غير متطابقة' : 'Passwords do not match');
      return;
    }
    if (!signUpData.agreeToTerms) {
      alert(language === 'ar' ? 'يجب الموافقة على شروط الخدمة' : 'You must agree to the terms');
      return;
    }
    if (emailExists) {
      alert(language === 'ar' ? 'البريد الإلكتروني مستخدم بالفعل' : 'Email already exists');
      return;
    }
    if (signUpData.rememberMe) {
      localStorage.setItem('rememberMe', JSON.stringify({
        email: signUpData.email,
        password: signUpData.password,
        rememberMe: true,
      }));
    }
    console.log('Sign up:', signUpData);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (signInData.rememberMe) {
      localStorage.setItem('rememberMe', JSON.stringify(signInData));
    } else {
      localStorage.removeItem('rememberMe');
    }
    console.log('Sign in:', signInData);
  };

  if (user) {
    setLocation('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-slate-900 to-purple-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* خلفية متحركة */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-green-400 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600 rounded-full blur-3xl"></div>
      </div>

      {/* Language Switcher */}
      <div className="absolute top-6 right-6 flex gap-2 z-20">
        <button
          onClick={() => setLanguage('ar')}
          className={`px-4 py-2 rounded-full font-semibold transition-all ${
            language === 'ar'
              ? 'bg-green-400 text-slate-900'
              : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
          }`}
        >
          العربية
        </button>
        <button
          onClick={() => setLanguage('en')}
          className={`px-4 py-2 rounded-full font-semibold transition-all ${
            language === 'en'
              ? 'bg-green-400 text-slate-900'
              : 'bg-slate-700/50 text-gray-300 hover:bg-slate-600/50'
          }`}
        >
          English
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-gradient-to-br from-purple-900 to-slate-900 rounded-3xl p-8 border border-green-400/30 shadow-2xl">
          {/* شعار Joker Pro */}
          <div className="flex flex-col items-center justify-center mb-8">
            <div className="relative w-16 h-16 mb-4">
              <div className="absolute inset-0 bg-gradient-to-br from-green-400 to-purple-600 rounded-full opacity-80"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">🃏</span>
              </div>
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white">JOKER</h2>
              <p className="text-green-400 text-sm font-semibold">PRO</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-8 border-b border-green-400/30">
            <button
              onClick={() => setIsSignUp(false)}
              className={`flex-1 pb-4 font-semibold transition-all ${
                !isSignUp
                  ? 'text-green-400 border-b-2 border-green-400'
                  : 'text-green-300/50 hover:text-green-300'
              }`}
            >
              {language === 'ar' ? 'ابدأ الآن' : 'Sign In'}
            </button>
            <button
              onClick={() => setIsSignUp(true)}
              className={`flex-1 pb-4 font-semibold transition-all ${
                isSignUp
                  ? 'text-green-400 border-b-2 border-green-400'
                  : 'text-green-300/50 hover:text-green-300'
              }`}
            >
              {language === 'ar' ? 'إنشاء حساب' : 'Sign Up'}
            </button>
          </div>

          {/* Sign In Form */}
          {!isSignUp ? (
            <motion.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              onSubmit={handleSignIn}
              className="space-y-4"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <Mail className="absolute right-3 top-3 w-5 h-5 text-green-400" />
                    <input
                      type="email"
                      name="email"
                      placeholder={language === 'ar' ? 'البريد الإلكتروني' : 'Email or Username'}
                      value={signInData.email}
                      onChange={handleSignInChange}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-full px-4 py-3 pr-10 border-2 border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all font-semibold"
                    />
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {tooltips[language].email}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <Lock className="absolute right-3 top-3 w-5 h-5 text-green-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder={language === 'ar' ? 'كلمة المرور' : 'Password'}
                      value={signInData.password}
                      onChange={handleSignInChange}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-full px-4 py-3 pr-10 pl-10 border-2 border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-3 text-green-400 hover:text-green-500"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {tooltips[language].password}
                </TooltipContent>
              </Tooltip>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="rememberMe"
                    checked={signInData.rememberMe}
                    onCheckedChange={(checked) =>
                      setSignInData(prev => ({ ...prev, rememberMe: checked as boolean }))
                    }
                    className="border-green-400"
                  />
                  <label htmlFor="rememberMe" className="text-sm text-green-300 cursor-pointer">
                    {language === 'ar' ? 'تذكر بيانات الدخول' : 'Remember me'}
                  </label>
                </div>
                <a href="#" className="text-sm text-green-400 hover:text-green-300">
                  {language === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot Password?'}
                </a>
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-green-400 to-purple-600 hover:from-green-500 hover:to-purple-700 text-white font-bold py-3 rounded-full transition-all shadow-lg hover:shadow-green-500/50"
              >
                {language === 'ar' ? 'ابدأ الآن' : 'LOG IN'}
              </motion.button>

              {/* Divider */}
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-green-400/30"></div>
                <span className="text-green-400 text-sm">OR</span>
                <div className="flex-1 h-px bg-green-400/30"></div>
              </div>

              {/* OAuth Buttons */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => window.location.href = getLoginUrl()}
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-slate-900 font-semibold py-3 rounded-full transition-all border-2 border-green-400"
                >
                  <FcGoogle className="w-5 h-5" />
                  Google
                </button>
                <button
                  type="button"
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-100 text-slate-900 font-semibold py-3 rounded-full transition-all border-2 border-green-400"
                >
                  <MdOutlineMailOutline className="w-5 h-5 text-blue-600" />
                  Hotmail
                </button>
              </div>

              {/* Sign Up Link */}
              <p className="text-center text-green-300 text-sm mt-6">
                {language === 'ar' ? "ليس لديك حساب؟ " : "Don't have an account? "}
                <button
                  onClick={() => setIsSignUp(true)}
                  className="text-green-400 hover:text-green-300 font-semibold"
                >
                  {language === 'ar' ? 'اشترك الآن' : 'Sign Up'}
                </button>
              </p>
            </motion.form>
          ) : (
            /* Sign Up Form */
            <motion.form
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              onSubmit={handleSignUp}
              className="space-y-4 max-h-96 overflow-y-auto pr-2"
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <User className="absolute right-3 top-3 w-5 h-5 text-green-400" />
                    <input
                      type="text"
                      name="firstName"
                      placeholder={language === 'ar' ? 'الاسم الأول' : 'First Name'}
                      value={signUpData.firstName}
                      onChange={handleSignUpChange}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-full px-4 py-3 pr-10 border-2 border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all font-semibold"
                    />
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {tooltips[language].firstName}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <User className="absolute right-3 top-3 w-5 h-5 text-green-400" />
                    <input
                      type="text"
                      name="lastName"
                      placeholder={language === 'ar' ? 'الاسم الأخير' : 'Last Name'}
                      value={signUpData.lastName}
                      onChange={handleSignUpChange}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-full px-4 py-3 pr-10 border-2 border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all font-semibold"
                    />
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {tooltips[language].lastName}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <Mail className="absolute right-3 top-3 w-5 h-5 text-green-400" />
                    <input
                      type="email"
                      name="email"
                      placeholder={language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                      value={signUpData.email}
                      onChange={handleSignUpChange}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-full px-4 py-3 pr-10 border-2 border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all font-semibold"
                    />
                    {checkingEmail && <span className="absolute left-3 top-3 text-green-400">⟳</span>}
                    {!checkingEmail && emailExists && <AlertCircle className="absolute left-3 top-3 w-5 h-5 text-red-400" />}
                    {!checkingEmail && !emailExists && signUpData.email && <CheckCircle2 className="absolute left-3 top-3 w-5 h-5 text-green-400" />}
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {tooltips[language].email}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <Phone className="absolute right-3 top-3 w-5 h-5 text-green-400" />
                    <input
                      type="tel"
                      name="phone"
                      placeholder={language === 'ar' ? 'رقم الهاتف' : 'Phone'}
                      value={signUpData.phone}
                      onChange={handleSignUpChange}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-full px-4 py-3 pr-10 border-2 border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all font-semibold"
                    />
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {tooltips[language].phone}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <Lock className="absolute right-3 top-3 w-5 h-5 text-green-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      placeholder={language === 'ar' ? 'كلمة المرور' : 'Password'}
                      value={signUpData.password}
                      onChange={handleSignUpChange}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-full px-4 py-3 pr-10 pl-10 border-2 border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-3 text-green-400 hover:text-green-500"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {tooltips[language].password}
                </TooltipContent>
              </Tooltip>

              <PasswordStrengthIndicator password={signUpData.password} />

              <Tooltip>
                <TooltipTrigger asChild>
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <Lock className="absolute right-3 top-3 w-5 h-5 text-green-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      placeholder={language === 'ar' ? 'تأكيد كلمة المرور' : 'Confirm Password'}
                      value={signUpData.confirmPassword}
                      onChange={handleSignUpChange}
                      className="w-full bg-white text-slate-900 placeholder-slate-400 rounded-full px-4 py-3 pr-10 pl-10 border-2 border-green-400 focus:outline-none focus:ring-2 focus:ring-green-400 transition-all font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute left-3 top-3 text-green-400 hover:text-green-500"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </motion.div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  {tooltips[language].confirmPassword}
                </TooltipContent>
              </Tooltip>

              {signUpData.confirmPassword && (
                <div className="flex items-center gap-2">
                  {signUpData.password === signUpData.confirmPassword ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                      <span className="text-green-400 text-sm">{language === 'ar' ? 'كلمات المرور متطابقة' : 'Passwords match'}</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-red-400" />
                      <span className="text-red-400 text-sm">{language === 'ar' ? 'كلمات المرور غير متطابقة' : 'Passwords do not match'}</span>
                    </>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2">
                <Checkbox
                  id="agreeToTerms"
                  checked={signUpData.agreeToTerms}
                  onCheckedChange={(checked) =>
                    setSignUpData(prev => ({ ...prev, agreeToTerms: checked as boolean }))
                  }
                  className="border-green-400"
                />
                <label htmlFor="agreeToTerms" className="text-sm text-green-300 cursor-pointer">
                  {language === 'ar' ? 'أوافق على شروط الخدمة والخصوصية' : 'I agree to Terms & Privacy'}
                </label>
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-green-400 to-purple-600 hover:from-green-500 hover:to-purple-700 text-white font-bold py-3 rounded-full transition-all shadow-lg hover:shadow-green-500/50"
              >
                {language === 'ar' ? 'إنشاء حساب' : 'SIGN UP'}
              </motion.button>

              <p className="text-center text-green-300 text-sm">
                {language === 'ar' ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
                <button
                  onClick={() => setIsSignUp(false)}
                  className="text-green-400 hover:text-green-300 font-semibold"
                >
                  {language === 'ar' ? 'سجل دخول' : 'Sign In'}
                </button>
              </p>
            </motion.form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
