import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  STORAGE_KEYS,
  initializeStoreData,
  readStorage,
  writeStorage,
} from '../utils/localStorage';

const AuthContext = createContext(null);

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safe } = user;
  return safe;
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    initializeStoreData();
    return readStorage(STORAGE_KEYS.USERS, []);
  });

  const [currentUser, setCurrentUser] = useState(() => {
    initializeStoreData();
    const session = readStorage(STORAGE_KEYS.SESSION, null);
    if (!session?.userId) return null;
    const storedUsers = readStorage(STORAGE_KEYS.USERS, []);
    const found = storedUsers.find((u) => u.id === session.userId);
    if (!found || found.isActive === false) return null;
    return sanitizeUser(found);
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.USERS, users);
  }, [users]);

  const login = (email, password) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid email or password.' };
    }

    if (found.isActive === false) {
      return {
        ok: false,
        error: 'This customer account has been deactivated. Contact support for assistance.',
      };
    }

    const safeUser = sanitizeUser(found);
    setCurrentUser(safeUser);
    writeStorage(STORAGE_KEYS.SESSION, { userId: found.id, role: found.role });

    // Merge guest cart items if a customer logs in
    if (found.role === 'customer') {
      const carts = readStorage(STORAGE_KEYS.CARTS, {});
      const guestCart = carts.guest || [];
      if (guestCart.length > 0) {
        const userCart = carts[found.id] || [];
        const merged = [...userCart];
        for (const item of guestCart) {
          const existingIdx = merged.findIndex((c) => c.id === item.id);
          if (existingIdx >= 0) {
            merged[existingIdx] = {
              ...merged[existingIdx],
              quantity: merged[existingIdx].quantity + item.quantity,
            };
          } else {
            merged.push(item);
          }
        }
        carts[found.id] = merged;
        delete carts.guest;
        writeStorage(STORAGE_KEYS.CARTS, carts);
        window.dispatchEvent(new Event('travelbox-cart-sync'));
      }
    }

    return { ok: true, user: safeUser };
  };

  const register = ({ name, email, password, phone = '', address = '' }) => {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanName || cleanName.length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }

    if (cleanEmail === 'admin@travelbox.com') {
      return {
        ok: false,
        error: 'This email is reserved. Admin accounts cannot be created via public registration.',
      };
    }

    if (!password || password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' };
    }

    const exists = users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newCustomer = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password,
      role: 'customer',
      isActive: true,
      phone: phone.trim(),
      address: address.trim(),
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...users, newCustomer];
    setUsers(nextUsers);
    writeStorage(STORAGE_KEYS.USERS, nextUsers);

    const safeUser = sanitizeUser(newCustomer);
    setCurrentUser(safeUser);
    writeStorage(STORAGE_KEYS.SESSION, { userId: newCustomer.id, role: 'customer' });

    // Move any guest cart items into newly registered customer's cart
    const carts = readStorage(STORAGE_KEYS.CARTS, {});
    if (carts.guest?.length) {
      carts[newCustomer.id] = carts.guest;
      delete carts.guest;
      writeStorage(STORAGE_KEYS.CARTS, carts);
      window.dispatchEvent(new Event('travelbox-cart-sync'));
    }

    return { ok: true, user: safeUser };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  };

  const updateProfile = (updates) => {
    if (!currentUser) return { ok: false, error: 'Not authenticated.' };

    const nextUsers = users.map((u) => {
      if (u.id !== currentUser.id) return u;
      return {
        ...u,
        name: updates.name?.trim() || u.name,
        phone: updates.phone !== undefined ? updates.phone.trim() : u.phone,
        address: updates.address !== undefined ? updates.address.trim() : u.address,
        password: updates.newPassword && updates.newPassword.length >= 6 ? updates.newPassword : u.password,
      };
    });

    setUsers(nextUsers);
    const updatedUser = nextUsers.find((u) => u.id === currentUser.id);
    setCurrentUser(sanitizeUser(updatedUser));
    return { ok: true };
  };

  const toggleCustomerStatus = (userId) => {
    const target = users.find((u) => u.id === userId);
    if (!target || target.role === 'admin') {
      return { ok: false, error: 'Super Admin status cannot be modified.' };
    }
    const nextUsers = users.map((u) =>
      u.id === userId ? { ...u, isActive: u.isActive === false ? true : false } : u
    );
    setUsers(nextUsers);
    return { ok: true };
  };

  const customers = users.filter((u) => u.role === 'customer').map(sanitizeUser);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        isAdmin: currentUser?.role === 'admin',
        isCustomer: currentUser?.role === 'customer',
        customers,
        login,
        register,
        logout,
        updateProfile,
        toggleCustomerStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
