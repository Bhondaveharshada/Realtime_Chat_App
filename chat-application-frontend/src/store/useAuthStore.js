import { create } from "zustand";

export const useAuthStore = create((set) => ({
  authUser:null,
  isSigningIn: false,
  isLogingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: true,

  checkAuth: async () => {
    try {
        const response = await axiosInstance.get("/auth/checkauth");
    } catch (error) {
        
    }
  }
  
}));