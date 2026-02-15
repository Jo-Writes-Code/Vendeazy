import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export type UserRole = 'founder' | 'operations' | 'refill' | 'technician';

export interface UserProfile {
  id: string;
  auth_user_id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone: string;
  status: string;
  created_at: string;
  last_active: string;
}

export interface TeamInvitation {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  status: string;
  created_at: string;
  expires_at: string;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string, role: UserRole) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  inviteTeamMember: (email: string, fullName: string, role: UserRole) => Promise<{ error: string | null }>;
  getTeamMembers: () => Promise<UserProfile[]>;
  getInvitations: () => Promise<TeamInvitation[]>;
  logAuditEvent: (action: string, details?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async (authUserId: string, email: string) => {
    try {
      const { data, error: fetchError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('auth_user_id', authUserId)
        .maybeSingle();

      if (fetchError) {
        console.error('Profile fetch error:', fetchError);
        return null;
      }

      if (data) {
        // Update last_active
        await supabase
          .from('user_profiles')
          .update({ last_active: new Date().toISOString() })
          .eq('id', data.id);
        setProfile(data as UserProfile);
        return data;
      }
      return null;
    } catch (err) {
      console.error('Error fetching profile:', err);
      return null;
    }
  }, []);

  // Check for existing session on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id, session.user.email || '');
        }
      } catch (err) {
        console.error('Init auth error:', err);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setUser(session.user);
        await fetchProfile(session.user.id, session.user.email || '');
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signIn = async (email: string, password: string): Promise<{ error: string | null }> => {
    try {
      setError(null);
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        const msg = signInError.message || 'Failed to sign in';
        setError(msg);
        return { error: msg };
      }

      if (data.user) {
        setUser(data.user);
        const profileData = await fetchProfile(data.user.id, data.user.email || '');
        
        if (!profileData) {
          setError('No profile found. Please contact your administrator.');
          await supabase.auth.signOut();
          setUser(null);
          return { error: 'No profile found. Please contact your administrator.' };
        }

        await logAuditEvent('Sign in', `User ${email} signed in`);
      }

      return { error: null };
    } catch (err: any) {
      const msg = err.message || 'An unexpected error occurred';
      setError(msg);
      return { error: msg };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    role: UserRole
  ): Promise<{ error: string | null }> => {
    try {
      setError(null);

      // Check if there's a pending invitation for this email
      const { data: invitation } = await supabase
        .from('team_invitations')
        .select('*')
        .eq('email', email.toLowerCase())
        .eq('status', 'pending')
        .maybeSingle();

      // If invitation exists, use the role from invitation
      const assignedRole = invitation ? invitation.role : role;

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
        const msg = signUpError.message || 'Failed to create account';
        setError(msg);
        return { error: msg };
      }

      if (data.user) {
        // Create user profile
        const { error: profileError } = await supabase
          .from('user_profiles')
          .insert({
            auth_user_id: data.user.id,
            email: email.toLowerCase(),
            full_name: fullName,
            role: assignedRole,
            status: 'active',
            invited_by: invitation?.invited_by || null,
          });

        if (profileError) {
          console.error('Profile creation error:', profileError);
          return { error: 'Account created but profile setup failed. Please contact support.' };
        }

        // Mark invitation as accepted
        if (invitation) {
          await supabase
            .from('team_invitations')
            .update({ status: 'accepted' })
            .eq('id', invitation.id);
        }

        setUser(data.user);
        await fetchProfile(data.user.id, email);
        await logAuditEvent('Sign up', `New user ${email} registered as ${assignedRole}`);
      }

      return { error: null };
    } catch (err: any) {
      const msg = err.message || 'An unexpected error occurred';
      setError(msg);
      return { error: msg };
    }
  };

  const signOut = async () => {
    try {
      await logAuditEvent('Sign out', `User ${profile?.email} signed out`);
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const resetPassword = async (email: string): Promise<{ error: string | null }> => {
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (resetError) {
        return { error: resetError.message };
      }
      return { error: null };
    } catch (err: any) {
      return { error: err.message || 'Failed to send reset email' };
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!profile) return;
    try {
      const { error: updateError } = await supabase
        .from('user_profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', profile.id);

      if (!updateError) {
        setProfile(prev => prev ? { ...prev, ...updates } : null);
      }
    } catch (err) {
      console.error('Update profile error:', err);
    }
  };

  const inviteTeamMember = async (
    email: string,
    fullName: string,
    role: UserRole
  ): Promise<{ error: string | null }> => {
    try {
      // Check if user already exists
      const { data: existing } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('email', email.toLowerCase())
        .maybeSingle();

      if (existing) {
        return { error: 'A user with this email already exists.' };
      }

      // Check for existing pending invitation
      const { data: existingInvite } = await supabase
        .from('team_invitations')
        .select('id')
        .eq('email', email.toLowerCase())
        .eq('status', 'pending')
        .maybeSingle();

      if (existingInvite) {
        return { error: 'An invitation has already been sent to this email.' };
      }

      const { error: inviteError } = await supabase
        .from('team_invitations')
        .insert({
          email: email.toLowerCase(),
          role,
          full_name: fullName,
          invited_by: profile?.id || null,
          status: 'pending',
        });

      if (inviteError) {
        return { error: inviteError.message };
      }

      await logAuditEvent('Invite sent', `Invited ${email} as ${role}`);
      return { error: null };
    } catch (err: any) {
      return { error: err.message || 'Failed to send invitation' };
    }
  };

  const getTeamMembers = async (): Promise<UserProfile[]> => {
    try {
      const { data, error: fetchError } = await supabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: true });

      if (fetchError) {
        console.error('Fetch team error:', fetchError);
        return [];
      }
      return (data || []) as UserProfile[];
    } catch (err) {
      console.error('Get team error:', err);
      return [];
    }
  };

  const getInvitations = async (): Promise<TeamInvitation[]> => {
    try {
      const { data, error: fetchError } = await supabase
        .from('team_invitations')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) {
        console.error('Fetch invitations error:', fetchError);
        return [];
      }
      return (data || []) as TeamInvitation[];
    } catch (err) {
      console.error('Get invitations error:', err);
      return [];
    }
  };

  const logAuditEvent = async (action: string, details?: string) => {
    try {
      await supabase.from('audit_log').insert({
        user_id: profile?.id || null,
        user_email: profile?.email || user?.email || 'system',
        action,
        details: details || '',
      });
    } catch (err) {
      console.error('Audit log error:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        error,
        signIn,
        signUp,
        signOut,
        resetPassword,
        updateProfile,
        inviteTeamMember,
        getTeamMembers,
        getInvitations,
        logAuditEvent,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
