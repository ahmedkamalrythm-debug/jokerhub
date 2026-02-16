import { Copy, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';

interface CategoryCardProps {
  category: string;
  prompts: string[];
  color: string;
  onClick: () => void;
}

const colors = [
  { bg: 'from-purple-600 to-purple-800', icon: 'text-purple-400' },
  { bg: 'from-pink-600 to-red-700', icon: 'text-pink-400' },
  { bg: 'from-orange-600 to-red-600', icon: 'text-orange-400' },
  { bg: 'from-yellow-600 to-orange-600', icon: 'text-yellow-400' },
  { bg: 'from-purple-700 to-indigo-800', icon: 'text-purple-400' },
  { bg: 'from-red-700 to-purple-700', icon: 'text-red-400' },
];

export default function CategoryCard({ category, prompts, color, onClick }: CategoryCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { t } = useLanguage();
  const colorClass = colors[parseInt(color) % colors.length];

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group cursor-pointer"
    >
      <div
        className={`relative h-48 rounded-2xl bg-gradient-to-br ${colorClass.bg} p-6 shadow-lg transition-all duration-300 ${
          isHovered ? 'shadow-2xl scale-105 -translate-y-2' : ''
        }`}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10 rounded-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white to-transparent"></div>
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col justify-between">
          <div>
            <h3 className="text-white text-xl font-bold mb-2 line-clamp-2">
              {category}
            </h3>
            <p className="text-white/80 text-sm">
              {prompts.length} {t('prompts')}
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
                  navigator.clipboard.writeText(randomPrompt);
                  toast.success(t('promptCopied'));
                }}
                className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
                title={t('randomPrompt')}
              >
                <Copy className="w-4 h-4 text-white" />
              </button>
            </div>
            <ChevronRight className={`w-5 h-5 text-white transition-transform duration-300 ${isHovered ? 'translate-x-1' : ''}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
