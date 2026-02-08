import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Map Supabase auth errors to safe, user-friendly messages
// This prevents account enumeration and hides infrastructure details
const getSafeAuthError = (error: unknown, context: 'signin' | 'signup' | 'signout'): string => {
  const errorMsg = (error as { message?: string })?.message?.toLowerCase() || '';
  
  if (context === 'signin') {
    if (errorMsg.includes('invalid') || errorMsg.includes('credentials')) {
      return 'Invalid email or password. Please try again.';
    }
    if (errorMsg.includes('email not confirmed')) {
      return 'Please verify your email address before signing in.';
    }
    return 'Sign in failed. Please check your credentials and try again.';
  }
  
  if (context === 'signup') {
    if (errorMsg.includes('already registered') || errorMsg.includes('already exists')) {
      return 'Unable to create account. Please try a different email or sign in.';
    }
    if (errorMsg.includes('password')) {
      return 'Password does not meet requirements. Please use a stronger password.';
    }
    if (errorMsg.includes('email')) {
      return 'Please enter a valid email address.';
    }
    return 'Sign up failed. Please try again later.';
  }
  
  return 'An error occurred. Please try again.';
};

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isStaff, setIsStaff] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const { toast } = useToast();

  const checkUserRoles = async (userId: string) => {
    try {
      const { data: roles, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);

      if (error) throw error;

      const roleList = roles?.map((r) => r.role) || [];
      setIsAdmin(roleList.includes("admin"));
      setIsStaff(roleList.includes("staff") || roleList.includes("admin"));
    } catch (error) {
      console.error("Error checking user roles:", error);
      setIsAdmin(false);
      setIsStaff(false);
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          await checkUserRoles(session.user.id);
        } else {
          setIsAdmin(false);
          setIsStaff(false);
        }

        setLoading(false);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        checkUserRoles(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('[Auth Error - SignIn]', error); // Keep full error for debugging
      toast({
        title: "Sign in failed",
        description: getSafeAuthError(error, 'signin'),
        variant: "destructive",
      });
      throw error;
    }

    toast({
      title: "Welcome back!",
      description: "You have signed in successfully.",
    });
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      console.error('[Auth Error - SignUp]', error); // Keep full error for debugging
      toast({
        title: "Sign up failed",
        description: getSafeAuthError(error, 'signup'),
        variant: "destructive",
      });
      throw error;
    }

    toast({
      title: "Check your email",
      description: "We sent you a confirmation link to complete your registration.",
    });
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('[Auth Error - SignOut]', error); // Keep full error for debugging
      toast({
        title: "Sign out failed",
        description: getSafeAuthError(error, 'signout'),
        variant: "destructive",
      });
      throw error;
    }

    toast({
      title: "Signed out",
      description: "You have been signed out successfully.",
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isStaff,
        isAdmin,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
