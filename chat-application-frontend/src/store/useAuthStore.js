import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";


export const useAuthStore = create((set) => ({
  authUser:null,
  isSigningIn: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: true,
  onlineUsers:[],

  checkAuth: async () => {
    try {
        const response = await axiosInstance.get("/auth/checkauth");
        set({ authUser: response.data.user, isCheckingAuth: false });
    } catch (error) {
        set({ authUser: null, isCheckingAuth: false });
        console.error("Error in checkAuth:", error);
    }
  },  
  
  signup: async (data)=>{
    set({ isSigningUp: true });
    try {
      const response = await axiosInstance.post("/auth/signup", data);
      toast.success("Signup successful!");
      set({ authUser: response.data.user, isSigningUp: false });
    } catch (error) {
      set({ isSigningUp: false });
      console.error("Error in signup:", error);
      throw error;
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data)=>{
    set({ isLoggingIn: true });
    try {
      const response = await axiosInstance.post("/auth/login", data);
      toast.success("Login successful!");
      set({ authUser: response.data.user });
    } catch (error) {

      toast.error("Login failed. Please check your credentials.");
      throw error;
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout : async () => {
    try {
      await axiosInstance.post("/auth/logout");
      set({ authUser: null });
      toast.success("Logout successful!");
    } catch (error) {
      console.error("Error in logout:", error);
      toast.error("Logout failed. Please try again.");
    }
  },

  updateProfile: async (data) => {
    set({ isUpdatingProfile: true });
    try {
      const response = await axiosInstance.patch("/auth/updateprofile", data);
      set({ authUser: response.data.user,  });
      toast.success("Profile updated successfully!");
    } catch (error) {
      return toast.error(error?.data?.message || "Profile update failed. Please try again.");
    }
    finally {
      set({ isUpdatingProfile: false });  
    }
  }

}));