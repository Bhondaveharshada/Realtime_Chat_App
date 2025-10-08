import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";
import {io} from 'socket.io-client'

const BASE_URL = import.meta.env.MODE === 'development'? "http://localhost:4000": "/"

export const useAuthStore = create((set,get) => ({
  authUser:null,
  isSigningIn: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: true,
  onlineUsers:[],
  socket :null,

  checkAuth: async () => {
    try {
        const response = await axiosInstance.get("/auth/checkauth");
        set({ authUser: response.data.user, isCheckingAuth: false });
        get().connectSocket();
    } catch (error) {
        set({ authUser: null, isCheckingAuth: false });
        console.error("Error in checkAuth:", error);
    }
  },  
  
  signup: async (data)=>{
    set({ isSigningUp: true });
    try {
      const response = await axiosInstance.post("/auth/signup", data);
      set({ authUser: response.data.user, isSigningUp: false });
      toast.success("Signup successful!");
      get().connectSocket();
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
      set({ authUser: response.data.user });
      toast.success("Login successful!");
      get().connectSocket();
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
      get().disConnectSocket();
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
  },

  connectSocket: async() =>{
       const {authUser} = get();
       if(!authUser || get().socket?.connected) return;
       const socket = io(BASE_URL,{
        query:{
          userId: authUser._id
        }
       });
       socket.connect();

       set({socket:socket});

       socket.on('getOnlineUsers',(userIds) => {
         set({onlineUsers : userIds})
       })
  },
  disConnectSocket: async()=>{
    if(get().socket?.connected) get().socket.disconnect() ;
  }

}));