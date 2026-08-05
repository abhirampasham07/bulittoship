import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, fullName: string, targetRole: string, experienceLevel: string) => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
  setDemoUser: (targetRole?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_KEY = 'careerpilot_demo_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(!isSupabaseConfigured);

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      if (!isSupabaseConfigured) {
        const storedDemo = localStorage.getItem(DEMO_KEY);
        if (storedDemo) {
          try {
            const parsed = JSON.parse(storedDemo);
            if (mounted) {
              setProfile(parsed.profile);
              setUser(parsed.user);
              setIsDemoMode(true);
            }
          } catch (e) {
            console.error('Failed to parse stored demo user:', e);
          }
        }
        if (mounted) setLoading(false);
        return;
      }

      try {
        const { data: sessionData } = await supabase.auth.getSession();
        if (mounted) {
          setSession(sessionData.session);
          setUser(sessionData.session?.user ?? null);
        }

        if (sessionData.session?.user) {
          await fetchProfile(sessionData.session.user.id);
        }
      } catch (err) {
        console.error('Error fetching Supabase auth session:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initAuth();

    if (isSupabaseConfigured) {
      const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, currentSession) => {
        if (!mounted) return;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          await fetchProfile(currentSession.user.id);
        } else {
          setProfile(null);
        }
        setLoading(false);
      });

      return () => {
        mounted = false;
        authListener.subscription.unsubscribe();
      };
    }
  }, []);

  async function fetchProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (!error && data) {
        setProfile(data as UserProfile);
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
    }
  }

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      if (!isSupabaseConfigured) {
        setDemoUser();
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (error) throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (
    email: string,
    pass: string,
    fullName: string,
    targetRole: string,
    experienceLevel: string
  ) => {
    setLoading(true);
    try {
      if (!isSupabaseConfigured) {
        const newDemoProfile: UserProfile = {
          id: 'demo-user-' + Date.now(),
          full_name: fullName || 'Student Developer',
          target_role: targetRole || 'Full Stack Engineer',
          experience_level: (experienceLevel as any) || 'Entry',
          skills: ['React', 'TypeScript', 'Node.js', 'SQL'],
          target_companies: ['Growth Startups', 'Tech Companies'],
          career_goals: 'Master technical interviews and land entry-level role.',
        };
        const mockUser = { id: newDemoProfile.id, email } as User;
        setProfile(newDemoProfile);
        setUser(mockUser);
        setIsDemoMode(true);
        localStorage.setItem(DEMO_KEY, JSON.stringify({ user: mockUser, profile: newDemoProfile }));
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password: pass,
        options: {
          data: {
            full_name: fullName,
            target_role: targetRole,
            experience_level: experienceLevel,
          },
        },
      });

      if (error) throw error;

      if (data.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: fullName,
          target_role: targetRole,
          experience_level: experienceLevel,
          skills: ['React', 'TypeScript', 'Node.js', 'SQL'],
          target_companies: ['Top Tech'],
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!profile) return;
    const updated = { ...profile, ...data };
    setProfile(updated);

    if (isDemoMode || !isSupabaseConfigured) {
      localStorage.setItem(DEMO_KEY, JSON.stringify({ user, profile: updated }));
      return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update(data)
        .eq('id', profile.id);
      if (error) throw error;
    } catch (err) {
      console.error('Error updating profile in Supabase:', err);
    }
  };

  const setDemoUser = (targetRole = 'Full Stack Engineer') => {
    const demoProfile: UserProfile = {
      id: 'demo-user-123',
      full_name: 'Alex Johnson',
      target_role: targetRole,
      experience_level: 'Entry',
      skills: ['React', 'TypeScript', 'Node.js', 'Express', 'SQL'],
      target_companies: ['Stripe', 'Vercel', 'Linear'],
      career_goals: 'Pass technical interview loops and excel at systems engineering.',
    };
    const mockUser = { id: demoProfile.id, email: 'alex@student.edu' } as User;
    setProfile(demoProfile);
    setUser(mockUser);
    setIsDemoMode(true);
    localStorage.setItem(DEMO_KEY, JSON.stringify({ user: mockUser, profile: demoProfile }));
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error('Error logging out:', err);
    } finally {
      setUser(null);
      setSession(null);
      setProfile(null);
      setIsDemoMode(!isSupabaseConfigured);
      localStorage.removeItem(DEMO_KEY);
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        isDemoMode,
        login,
        register,
        updateProfile,
        logout,
        setDemoUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
