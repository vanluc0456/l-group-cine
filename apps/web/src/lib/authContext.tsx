'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ProfileDTO, UserDTO } from '@cineflow/shared-types';
import { apiClient } from './api';

interface AuthContextValue {
  user: UserDTO | null;
  activeProfile: ProfileDTO | null;
  loading: boolean;
  setActiveProfile: (p: ProfileDTO) => void;
  loginWithToken: (token: string, user: UserDTO) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  activeProfile: null,
  loading: true,
  setActiveProfile: () => {},
  loginWithToken: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [activeProfile, setActiveProfileState] = useState<ProfileDTO | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = window.localStorage.getItem('cineflow_token');
    if (!token) {
      setLoading(false);
      return;
    }

    apiClient
      .me()
      .then((u) => {
        setUser(u);
        const savedProfileId = window.localStorage.getItem('cineflow_profile_id');
        const matched = u.profiles.find((p) => p.id === savedProfileId) ?? u.profiles[0] ?? null;
        setActiveProfileState(matched);
      })
      .catch(() => {
        window.localStorage.removeItem('cineflow_token');
      })
      .finally(() => setLoading(false));
  }, []);

  const setActiveProfile = (p: ProfileDTO) => {
    setActiveProfileState(p);
    window.localStorage.setItem('cineflow_profile_id', p.id);
  };

  const loginWithToken = (token: string, u: UserDTO) => {
    window.localStorage.setItem('cineflow_token', token);
    setUser(u);
    const firstProfile = u.profiles[0] ?? null;
    if (firstProfile) {
      setActiveProfile(firstProfile);
    }
  };

  const logout = () => {
    window.localStorage.removeItem('cineflow_token');
    window.localStorage.removeItem('cineflow_profile_id');
    setUser(null);
    setActiveProfileState(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, activeProfile, loading, setActiveProfile, loginWithToken, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
