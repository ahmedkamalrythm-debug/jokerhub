import { useState } from 'react';
import { Copy, Share2, Trash2, ArrowRight, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { useUser } from '@/contexts/UserContext';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';

const shareOptions = [
  { id: 'whatsapp', name: 'WhatsApp', icon: '💬', color: 'bg-green-600' },
  { id: 'facebook', name: 'Facebook', icon: '👍', color: 'bg-blue-600' },
  { id: 'twitter', name: 'Twitter', icon: '𝕏', color: 'bg-black' },
  { id: 'linkedin', name: 'LinkedIn', icon: '💼', color: 'bg-blue-700' },
  { id: 'email', name: 'Email', icon: '✉️', color: 'bg-red-600' },
];

export default function Favorites() {
  const { favorites, removeFavorite, user } = useUser();
  const { t, language } = useLanguage();
  const [sharePrompt, setSharePrompt] = useState<string | null>(null);
  const [shareCategory, setShareCategory] = useState<string | null>(null);

  const handleShare = (platform: string, prompt: string, category: string) => {
    const text = `${language === 'ar' ? 'أمر ذكي من برو جوكر' : 'Smart Prompt from Pro Joker'}: "${prompt}"`;
    const url = window.location.href;

    let shareUrl = '';

    switch (platform) {
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'email':
        shareUrl = `mailto:?subject=${encodeURIComponent('Pro Joker Prompt')}&body=${encodeURIComponent(text)}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  const handleCopy = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    toast.success(t('promptCopied'));
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground text-lg">
            {language === 'ar' ? 'الرجاء تسجيل الدخول أولاً' : 'Please sign in first'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border sticky top-0 z-40 bg-background/80 backdrop-blur-md">
        <div className="container py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                {language === 'ar' ? '❤️ المفضلة' : '❤️ Favorites'}
              </h1>
              <p className="text-muted-foreground mt-1">
                {language === 'ar' ? `مرحباً ${user.name}` : `Welcome ${user.name}`}
              </p>
            </div>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-12">
        {favorites.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg mb-2">
              {language === 'ar' ? 'لا توجد أوامر مفضلة' : 'No favorite prompts yet'}
            </p>
            <p className="text-muted-foreground text-sm">
              {language === 'ar' ? 'أضف أوامر إلى المفضلة من المكتبة' : 'Add prompts to favorites from the library'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-card rounded-lg p-4 border border-border">
                <p className="text-muted-foreground text-sm">
                  {language === 'ar' ? 'إجمالي المفضلة' : 'Total Favorites'}
                </p>
                <p className="text-3xl font-bold text-accent">{favorites.length}</p>
              </div>
              <div className="bg-card rounded-lg p-4 border border-border">
                <p className="text-muted-foreground text-sm">
                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                </p>
                <p className="text-sm font-mono text-foreground truncate">{user.email}</p>
              </div>
              <div className="bg-card rounded-lg p-4 border border-border">
                <p className="text-muted-foreground text-sm">
                  {language === 'ar' ? 'الفئات' : 'Categories'}
                </p>
                <p className="text-3xl font-bold text-accent">
                  {new Set(favorites.map(f => f.category)).size}
                </p>
              </div>
            </div>

            {/* Favorites List */}
            <div className="space-y-3">
              {favorites.map((favorite, index) => (
                <div
                  key={index}
                  className="bg-card rounded-lg p-4 border border-border hover:border-accent transition-colors group"
                >
                  <div className="flex items-start gap-4 mb-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-accent uppercase mb-2">
                        {favorite.category}
                      </p>
                      <p className="text-foreground text-sm leading-relaxed">
                        {favorite.prompt}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => handleCopy(favorite.prompt)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary hover:bg-accent hover:text-white text-muted-foreground transition-colors text-sm"
                    >
                      <Copy className="w-4 h-4" />
                      {language === 'ar' ? 'نسخ' : 'Copy'}
                    </button>

                    <button
                      onClick={() => {
                        setSharePrompt(favorite.prompt);
                        setShareCategory(favorite.category);
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary hover:bg-accent hover:text-white text-muted-foreground transition-colors text-sm"
                    >
                      <Share2 className="w-4 h-4" />
                      {language === 'ar' ? 'شارك' : 'Share'}
                    </button>

                    <button
                      onClick={() => removeFavorite(favorite.category, favorite.prompt)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors text-sm ml-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                      {language === 'ar' ? 'حذف' : 'Delete'}
                    </button>
                  </div>

                  {/* Share Options */}
                  {sharePrompt === favorite.prompt && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-xs text-muted-foreground mb-3">
                        {language === 'ar' ? 'شارك على' : 'Share on'}
                      </p>
                      <div className="grid grid-cols-5 gap-2">
                        {shareOptions.map(option => (
                          <button
                            key={option.id}
                            onClick={() => {
                              handleShare(option.id, favorite.prompt, favorite.category);
                              setSharePrompt(null);
                            }}
                            className={`${option.color} text-white py-2 rounded-lg hover:opacity-80 transition-opacity text-sm font-medium flex items-center justify-center gap-1`}
                          >
                            <span>{option.icon}</span>
                            <span className="hidden sm:inline text-xs">{option.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
