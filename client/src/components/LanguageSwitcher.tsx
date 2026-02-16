import { Globe } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Language } from '@/lib/translations';

export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex items-center gap-2 bg-secondary rounded-lg p-1">
      <button
        onClick={() => setLanguage('ar')}
        className={`px-4 py-2 rounded-md transition-all font-medium text-sm ${
          language === 'ar'
            ? 'bg-accent text-white'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        العربية
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`px-4 py-2 rounded-md transition-all font-medium text-sm ${
          language === 'en'
            ? 'bg-accent text-white'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        English
      </button>
    </div>
  );
}
