import { Copy, X, Heart, Share2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';
import { useUser } from '@/contexts/UserContext';

interface PromptListProps {
  category: string;
  prompts: string[];
  onClose: () => void;
}

const shareOptions = [
  { id: 'whatsapp', name: 'WhatsApp', icon: '💬', color: 'bg-green-600' },
  { id: 'facebook', name: 'Facebook', icon: '👍', color: 'bg-blue-600' },
  { id: 'twitter', name: 'Twitter', icon: '𝕏', color: 'bg-black' },
  { id: 'linkedin', name: 'LinkedIn', icon: '💼', color: 'bg-blue-700' },
  { id: 'email', name: 'Email', icon: '✉️', color: 'bg-red-600' },
];

export default function PromptList({ category, prompts, onClose }: PromptListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [shareIndex, setShareIndex] = useState<number | null>(null);
  const { t, language } = useLanguage();
  const { addFavorite, removeFavorite, isFavorite } = useUser();

  const filteredPrompts = prompts.filter(prompt =>
    prompt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCopy = (prompt: string, index: number) => {
    navigator.clipboard.writeText(prompt);
    setCopiedIndex(index);
    toast.success(t('promptCopied'));
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleShare = (platform: string, prompt: string) => {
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

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="border-b border-border p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{category}</h2>
            <p className="text-muted-foreground mt-1">{filteredPrompts.length} {t('prompts')} من {prompts.length}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-foreground" />
          </button>
        </div>

        {/* Search */}
        <div className="border-b border-border p-6">
          <input
            type="text"
            placeholder={t('searchPromptPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-secondary text-foreground placeholder-muted-foreground rounded-lg px-4 py-3 border border-border focus:outline-none focus:ring-2 focus:ring-accent transition-all"
          />
        </div>

        {/* Prompts List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {filteredPrompts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">{t('noPromptsFound')}</p>
            </div>
          ) : (
            filteredPrompts.map((prompt, index) => {
              const isFav = isFavorite(category, prompt);
              return (
                <div key={index} className="group">
                  <div className="bg-secondary hover:bg-secondary/80 rounded-lg p-4 transition-all duration-200 flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground text-sm leading-relaxed line-clamp-3">
                        {prompt}
                      </p>
                    </div>
                    <div className="flex-shrink-0 flex gap-2">
                      <button
                        onClick={() => {
                          if (isFav) {
                            removeFavorite(category, prompt);
                            toast.success(language === 'ar' ? 'تم الحذف من المفضلة' : 'Removed from favorites');
                          } else {
                            addFavorite(category, prompt);
                            toast.success(language === 'ar' ? 'تمت الإضافة إلى المفضلة' : 'Added to favorites');
                          }
                        }}
                        className={`p-2 rounded-lg transition-all duration-200 ${
                          isFav
                            ? 'bg-accent text-white'
                            : 'bg-border text-muted-foreground hover:bg-accent hover:text-white'
                        }`}
                        title={language === 'ar' ? 'إضافة إلى المفضلة' : 'Add to favorites'}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        onClick={() => setShareIndex(shareIndex === index ? null : index)}
                        className="p-2 rounded-lg bg-border text-muted-foreground hover:bg-accent hover:text-white transition-all duration-200"
                        title={language === 'ar' ? 'شارك الأمر' : 'Share prompt'}
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleCopy(prompt, index)}
                        className={`p-2 rounded-lg transition-all duration-200 ${
                          copiedIndex === index
                            ? 'bg-accent text-white'
                            : 'bg-border text-muted-foreground hover:bg-accent hover:text-white'
                        }`}
                        title={t('copyPrompt')}
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Share Options */}
                  {shareIndex === index && (
                    <div className="mt-2 bg-secondary rounded-lg p-3 flex gap-2 flex-wrap">
                      {shareOptions.map(option => (
                        <button
                          key={option.id}
                          onClick={() => {
                            handleShare(option.id, prompt);
                            setShareIndex(null);
                          }}
                          className={`${option.color} text-white px-3 py-2 rounded-lg hover:opacity-80 transition-opacity text-xs font-medium flex items-center gap-1`}
                        >
                          <span>{option.icon}</span>
                          <span className="hidden sm:inline">{option.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
