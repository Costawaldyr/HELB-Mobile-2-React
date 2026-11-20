import { create } from 'zustand';

type UserState = {
    isLoggedIn: boolean;
    isInitializing: boolean; // vrai tant que Firebase n'a pas répondu
    shouldCreateAccount: boolean;
    logIn: () => void;
    logOut: () => void;
    setShouldCreateAccount: (value: boolean) => void;
};

// Firebase garde la session : le store ne fait que la refléter
export const useAuthStore = create<UserState>((set) => ({
    
    isLoggedIn: false,
    isInitializing: true,
    shouldCreateAccount: false,

    logIn: () => set({ 
        isLoggedIn: true, 
        isInitializing: false 
    }),

    logOut: () => set({
        isLoggedIn: false, 
        isInitializing: false, 
        shouldCreateAccount: false 
    }),

    setShouldCreateAccount: (value) => set({
        shouldCreateAccount: value 
    }),

}));