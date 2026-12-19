import { createContext, useContext, useEffect, useState } from 'react';
import { storageService } from '@/services/storageService';
import { INITIAL_USER_ADDRESSES } from '@/mock/customers';

const AuthContext = createContext(null);

const DEMO_USER = {
  id: 'cust-1',
  name: 'Amina Rahman',
  email: 'amina.rahman@example.com',
  phone: '+880 1712-445590',
  district: 'Dhaka',
  city: 'Banani',
  tier: 'VIP Importer',
  joinedDate: '2026-04-12',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storageService.get('auth_user', DEMO_USER));
  const [addresses, setAddresses] = useState(() =>
    storageService.get('user_addresses', INITIAL_USER_ADDRESSES)
  );

  useEffect(() => {
    storageService.set('auth_user', user);
  }, [user]);

  useEffect(() => {
    storageService.set('user_addresses', addresses);
  }, [addresses]);

  const login = ({ email, name }) => {
    const loggedIn = {
      ...DEMO_USER,
      email: email || DEMO_USER.email,
      name: name || (email === DEMO_USER.email ? DEMO_USER.name : email.split('@')[0]),
    };
    setUser(loggedIn);
    return loggedIn;
  };

  const loginDemoUser = () => {
    setUser(DEMO_USER);
    return DEMO_USER;
  };

  const register = ({ name, email, phone, district }) => {
    const registered = {
      id: `cust-${Date.now().toString().slice(-4)}`,
      name,
      email,
      phone,
      district: district || 'Dhaka',
      city: district || 'Dhaka',
      tier: 'Member',
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setUser(registered);
    return registered;
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = (updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const addAddress = (addr) => {
    const newAddr = {
      id: `addr-${Date.now()}`,
      ...addr,
      isDefault: addresses.length === 0 || Boolean(addr.isDefault),
    };
    setAddresses((prev) => {
      const cleaned = newAddr.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [newAddr, ...cleaned];
    });
  };

  const setDefaultAddress = (id) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const deleteAddress = (id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        loginDemoUser,
        register,
        logout,
        updateProfile,
        addresses,
        addAddress,
        setDefaultAddress,
        deleteAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider');
  return ctx;
}
