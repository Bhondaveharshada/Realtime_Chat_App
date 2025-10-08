import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";
import { use } from "react";

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,

 

  fetchUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const response = await axiosInstance.get("/message/users");
      set({ users: response.data });
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.error || error.response?.data?.message || "Failed to load users.");

    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const response = await axiosInstance.get(`/message/user/chat/${userId}`);
      set({ messages: response.data });
      console.log("response of messages",response.data)
      return response.data;
    } catch (error) {
      
      toast.error( error.response.error ||"Failed to load messages.");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage : async (messageData)=>{
    const {messages , selectedUser} = get()
    try {
      const response = await axiosInstance.post(`/message/send/${selectedUser._id}`,messageData);
      set({messages:[...messages, response.data]})

    } catch (error) {
      toast.error(error.response.data.message);
    }
  },

  listenToMessages : () =>{
        const {selectedUser} = get();
        if(!selectedUser) return; 
        const socket = useAuthStore.getState().socket;

        socket.on('newMessage',(newMessage)=>{
          const isMessageSentFromSelectUser = newMessage.senderId === selectedUser._id 
          if(!isMessageSentFromSelectUser) return ;
               set({
                messages: [...get().messages, newMessage]
              });
        });
      
  },

  unsubscribeFromMessages : ()=>{
        const socket = useAuthStore.getState().socket;
        socket.off('newMessage')
  },
   setSelectedUser: (selectedUser) => set({ selectedUser }),
}));
