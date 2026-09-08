import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { Language, Translations, translations } from './translations';
import { FoodItem } from '../types';
import { Languages, ChevronDown, Check } from 'lucide-react';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  getDishName: (item: FoodItem) => string;
  getDishDescription: (item: FoodItem) => string;
  getCategoryName: (cat: string) => string;
  getSpiceLabel: (spice?: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'dawat_rasoi_lang';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'en' || saved === 'hi') {
        return saved;
      }
    } catch {
      // Fallback
    }
    return 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  };

  const t = translations[language];

  const getDishName = (item: FoodItem): string => {
    if (language === 'hi' && item.hindiName) {
      return item.hindiName;
    }
    return item.name;
  };

  const getDishDescription = (item: FoodItem): string => {
    if (language === 'hi' && item.hindiDescription) {
      return item.hindiDescription;
    }
    return item.description;
  };

  const getCategoryName = (cat: string): string => {
    return t.categories[cat] || cat;
  };

  const getSpiceLabel = (spice?: string): string => {
    if (!spice) return t.spiceLevels['Mild'];
    return t.spiceLevels[spice] || spice;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        getDishName,
        getDishDescription,
        getCategoryName,
        getSpiceLabel,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const languages: { code: Language; label: string; nativeLabel: string; badge: string }[] = [
    { code: 'en', label: 'English', nativeLabel: 'English', badge: 'EN' },
    { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', badge: 'HI' },
  ];

  const current = languages.find((l) => l.code === language) || languages[0];

  return (
    <div id="language-dropdown-container" ref={dropdownRef} className="relative inline-block text-left">
      <button
        id="language-dropdown-btn"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100/90 hover:bg-stone-200/80 active:bg-stone-200 border border-stone-200/90 rounded-xl text-xs font-semibold text-stone-800 transition-all cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40 select-none"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Select Language"
      >
        <Languages className="w-3.5 h-3.5 text-amber-700 shrink-0" />
        <span className="font-bold text-stone-900 tracking-tight">{current.nativeLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-stone-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          id="language-dropdown-menu"
          className="absolute right-0 mt-1.5 w-44 origin-top-right bg-white rounded-xl shadow-lg border border-stone-200 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100 focus:outline-none"
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="language-dropdown-btn"
        >
          <div className="px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-stone-600 border-b border-stone-100 mb-1">
            Language / भाषा
          </div>
          {languages.map((item) => {
            const isSelected = language === item.code;
            return (
              <button
                key={item.code}
                id={`lang-opt-${item.code}`}
                type="button"
                onClick={() => {
                  setLanguage(item.code);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-lg transition-colors cursor-pointer text-left ${
                  isSelected
                    ? 'bg-amber-50 text-amber-950 font-bold border border-amber-200/70'
                    : 'text-stone-700 hover:bg-stone-100 hover:text-stone-900'
                }`}
                role="menuitem"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-mono font-bold ${
                      isSelected ? 'bg-amber-500 text-stone-950' : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                  <div>
                    <span className="block text-xs font-semibold leading-none">{item.nativeLabel}</span>
                    {item.nativeLabel !== item.label && (
                      <span className="block text-[10px] text-stone-600 leading-none mt-0.5">
                        {item.label}
                      </span>
                    )}
                  </div>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-amber-700 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
