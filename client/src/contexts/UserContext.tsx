import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface UserData {
  name: string;
  email: string;
}

export interface FavoritePrompt {
  category: string;
  prompt: string;
  addedAt: number;
}

interface UserContextType {
  user: UserData | null;
  setUser: (user: UserData) => void;
  favorites: FavoritePrompt[];
  addFavorite: (category: string, prompt: string) => void;
  removeFavorite: (category: string, prompt: string) => void;
  isFavorite: (category: string, prompt: string) => boolean;
  clearFavorites: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserData | null>(() => {
    const saved = localStorage.getItem('proJokerUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [favorites, setFavorites] = useState<FavoritePrompt[]>(() => {
    const saved = localStorage.getItem('proJokerFavorites');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('proJokerUser', JSON.stringify(user));
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('proJokerFavorites', JSON.stringify(favorites));
  }, [favorites]);

  const setUser = (userData: UserData) => {
    setUserState(userData);
  };

  const addFavorite = (category: string, prompt: string) => {
    setFavorites(prev => {
      const exists = prev.some(fav => fav.category === category && fav.prompt === prompt);
      if (!exists) {
        return [...prev, { category, prompt, addedAt: Date.now() }];
      }
      return prev;
    });
  };

  const removeFavorite = (category: string, prompt: string) => {
    setFavorites(prev => prev.filter(fav => !(fav.category === category && fav.prompt === prompt)));
  };

  const isFavorite = (category: string, prompt: string) => {
    return favorites.some(fav => fav.category === category && fav.prompt === prompt);
  };

  const clearFavorites = () => {
    setFavorites([]);
  };

  return (
    <UserContext.Provider value={{ user, setUser, favorites, addFavorite, removeFavorite, isFavorite, clearFavorites }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
}
