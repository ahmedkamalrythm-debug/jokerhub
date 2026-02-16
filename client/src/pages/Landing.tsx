import { useState } from 'react';
import { useLocation } from 'wouter';
import { useUser } from '@/contexts/UserContext';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';

export default function Landing() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser } = useUser();
  const [location, setLocation] = useLocation();
  const { t, language } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError(language === 'ar' ? 'الرجاء إدخال الاسم' : 'Please enter your name');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setError(language === 'ar' ? 'الرجاء إدخال بريد إلكتروني صحيح' : 'Please enter a valid email');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setUser({ name, email });
      setLocation('/library');
      setLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary flex flex-col">
      {/* Header with Language Switcher */}
      <div className="container py-6 flex justify-end">
        <LanguageSwitcher />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          {/* Logo/Title */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-foreground mb-3">
              برو جوكر
            </h1>
            <p className="text-muted-foreground text-lg">
              {language === 'ar' ? 'مكتبة الأوامر الذكية' : 'Smart Prompts Library'}
            </p>
            <div className="mt-6 h-1 w-16 bg-gradient-to-r from-accent via-pink-500 to-orange-500 mx-auto rounded-full"></div>
          </div>

          {/* Form Card */}
          <div className="bg-card rounded-2xl p-8 shadow-2xl border border-border">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {language === 'ar' ? 'ابدأ الآن' : 'Get Started'}
            </h2>
            <p className="text-muted-foreground mb-8">
              {language === 'ar' ? 'أدخل بيانات للوصول إلى مكتبة الأوامر' : 'Enter your details to access the prompts library'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name Input */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {language === 'ar' ? 'الاسم' : 'Name'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={language === 'ar' ? 'أدخل اسمك' : 'Enter your name'}
                  className="w-full bg-secondary text-foreground placeholder-muted-foreground rounded-lg px-4 py-3 border border-border focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                />
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={language === 'ar' ? 'أدخل بريدك الإلكتروني' : 'Enter your email'}
                  className="w-full bg-secondary text-foreground placeholder-muted-foreground rounded-lg px-4 py-3 border border-border focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-accent via-pink-500 to-orange-500 hover:shadow-lg text-white font-bold py-3 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    {language === 'ar' ? 'جاري...' : 'Loading...'}
                  </span>
                ) : language === 'ar' ? (
                  'ابدأ الآن'
                ) : (
                  'Get Started'
                )}
              </button>
            </form>

            {/* Info Text */}
            <p className="text-xs text-muted-foreground text-center mt-6">
              {language === 'ar'
                ? 'بيانات آمنة وخاصة - لن نشاركها مع أحد'
                : 'Your data is safe and private - we never share it'}
            </p>
          </div>

          {/* Features */}
          <div className="mt-12 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl mb-2">🎯</div>
              <p className="text-xs text-muted-foreground">
                {language === 'ar' ? '+15000 أمر' : '+15000 Prompts'}
              </p>
            </div>
            <div>
              <div className="text-2xl mb-2">🌍</div>
              <p className="text-xs text-muted-foreground">
                {language === 'ar' ? 'لغتان' : 'Bilingual'}
              </p>
            </div>
            <div>
              <div className="text-2xl mb-2">📤</div>
              <p className="text-xs text-muted-foreground">
                {language === 'ar' ? 'شارك بسهولة' : 'Easy Share'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
