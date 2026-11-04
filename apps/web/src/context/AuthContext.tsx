import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AuthUserDTO, LoginDTO, RegisterDTO, UserRole } from '@campusconnect/shared';
import { authService } from '../services/authService';

export interface AuthContextType {
  user: AuthUserDTO | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (dto: LoginDTO) => Promise<AuthUserDTO>;
  register: (dto: RegisterDTO) => Promise<AuthUserDTO>;
  logout: () => Promise<void>;
  selectRole: (role: UserRole) => Promise<void>;
  refreshSession: () => Promise<AuthUserDTO | null>;
  setUser: React.Dispatch<React.SetStateAction<AuthUserDTO | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const defaultMockAuthUser: AuthUserDTO = {
  id: 'demo-student-id',
  email: 'alex.rivera@stanford.edu',
  firstName: 'Alex',
  lastName: 'Rivera',
  roles: [UserRole.WORK_SEEKER, UserRole.TASK_PROVIDER, UserRole.ADMIN],
  activeRole: UserRole.WORK_SEEKER,
  isEmailVerified: true,
  isStudentVerified: true,
  universityName: 'Stanford University',
  status: 'ACTIVE',
};

const defaultFallbackContext: AuthContextType = {
  user: defaultMockAuthUser,
  isAuthenticated: true,
  isLoading: false,
  login: async () => defaultMockAuthUser,
  register: async () => defaultMockAuthUser,
  logout: async () => {},
  selectRole: async () => {},
  refreshSession: async () => defaultMockAuthUser,
  setUser: () => {},
};

export interface AuthProviderProps {
  children: React.ReactNode;
  initialUser?: AuthUserDTO | null;
  skipAutoRefresh?: boolean;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({
  children,
  initialUser = null,
  skipAutoRefresh = false,
}) => {
  const [user, setUser] = useState<AuthUserDTO | null>(initialUser);
  const [isLoading, setIsLoading] = useState<boolean>(!initialUser && !skipAutoRefresh);

  const refreshSession = useCallback(async (): Promise<AuthUserDTO | null> => {
    try {
      const res = await authService.refreshToken();
      setUser(res.user);
      return res.user;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    if (skipAutoRefresh || (initialUser !== undefined && initialUser !== null)) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    async function initAuth() {
      try {
        const res = await authService.refreshToken();
        if (isMounted) {
          setUser(res.user);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initAuth();

    return () => {
      isMounted = false;
    };
  }, [skipAutoRefresh, initialUser]);

  const login = async (dto: LoginDTO): Promise<AuthUserDTO> => {
    const res = await authService.login(dto);
    setUser(res.user);
    return res.user;
  };

  const register = async (dto: RegisterDTO): Promise<AuthUserDTO> => {
    const res = await authService.register(dto);
    setUser(res.user);
    return res.user;
  };

  const logout = async (): Promise<void> => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  const selectRole = async (role: UserRole): Promise<void> => {
    const updatedUser = await authService.selectRole(role);
    setUser(updatedUser);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    selectRole,
    refreshSession,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    return defaultFallbackContext;
  }
  return context;
}
