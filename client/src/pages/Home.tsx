import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, Heart, Plus } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * Pro Joker - Home Page
 * Main landing page with library access and community prompts
 */
export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const { t, language } = useLanguage();
  const [, setLocation] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="animate-spin w-12 h-12 text-accent mx-auto mb-4" />
          <p className="text-muted-foreground">{language === 'ar' ? 'جاري التحميل...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary">
        <div className="text-center max-w-md">
          <h1 className="text-5xl font-bold text-foreground mb-4">برو جوكر</h1>
          <p className="text-muted-foreground mb-8">
            {language === 'ar' ? 'مكتبة الأوامر الذكية' : 'Smart Prompts Library'}
          </p>
          <Button
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-accent hover:bg-accent/90 text-white font-bold px-8 py-3"
          >
            {language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border sticky top-0 z-40 bg-background/80 backdrop-blur-md">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">برو جوكر</h1>
              <p className="text-muted-foreground">
                {language === 'ar' ? `مرحباً ${user?.name}` : `Welcome ${user?.name}`}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setLocation('/library')}
                variant="outline"
                className="gap-2"
              >
                <Heart className="w-4 h-4" />
                {language === 'ar' ? 'المكتبة' : 'Library'}
              </Button>
              <Button
                onClick={() => setLocation('/community')}
                variant="outline"
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                {language === 'ar' ? 'المجتمع' : 'Community'}
              </Button>
              <Button
                onClick={() => logout()}
                variant="ghost"
              >
                {language === 'ar' ? 'تسجيل الخروج' : 'Logout'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Library Section */}
          <div
            onClick={() => setLocation('/library')}
            className="bg-card rounded-2xl p-8 border border-border hover:border-accent cursor-pointer transition-all hover:shadow-lg"
          >
            <h2 className="text-2xl font-bold text-foreground mb-4">
              {language === 'ar' ? '📚 مكتبة الأوامر' : '📚 Prompts Library'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {language === 'ar'
                ? 'تصفح أكثر من 15000 أمر ذكي مقسمة إلى فئات مختلفة'
                : 'Browse over 15,000 smart prompts organized by categories'}
            </p>
            <Button className="w-full bg-accent hover:bg-accent/90">
              {language === 'ar' ? 'ابدأ الآن' : 'Get Started'}
            </Button>
          </div>

          {/* Community Section */}
          <div
            onClick={() => setLocation('/community')}
            className="bg-card rounded-2xl p-8 border border-border hover:border-accent cursor-pointer transition-all hover:shadow-lg"
          >
            <h2 className="text-2xl font-bold text-foreground mb-4">
              {language === 'ar' ? '👥 مجتمع الأوامر' : '👥 Community Prompts'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {language === 'ar'
                ? 'شارك أوامرك الخاصة والتفاعل مع المجتمع'
                : 'Share your own prompts and interact with the community'}
            </p>
            <Button className="w-full bg-accent hover:bg-accent/90">
              {language === 'ar' ? 'اكتشف الآن' : 'Explore'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
