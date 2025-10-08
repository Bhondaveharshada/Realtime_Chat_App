import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId , io } from "../lib/socket.js";


export const getUserForSideBar = async (req, res) => {
   try {
    const loggedInUserId = req.user.id;
    const filteredUsers = await User.find({_id: {$ne: loggedInUserId}}).select('-password');
    if(!filteredUsers) {
        return res.status(404).json({message: "No users found"});
    }else{
        res.status(200).json(filteredUsers);
    }

   } catch (error) {
    res.status(500).json({message: "Server Error", error:error.message});
   }
};

export const getMessagesBetweenUsers = async (req, res) => {
    try {
        const loggedInUserId = req.user.id;
        const {id:userToChatId} = req.params;

        const messages = await Message.find({
            $or: [
                { senderId: loggedInUserId, receiverId: userToChatId },
                { senderId: userToChatId, receiverId: loggedInUserId }
            ]
        }).sort({ createdAt: 1 }); // Sort messages by creation time in ascending order
        res.status(200).json(messages);
    } catch (error) {
        return res.status(500).json({message: "Server Error", error:error.message});
    }
};

export const sendMessage = async (req, res) => {
    try {
        const senderId = req.user.id;
        const { text, image} = req.body;
        const {id:receiverId} = req.params; 
        console.log(senderId, receiverId )
        let imageUrl ;
        if(image){
            const uploadedImage = await cloudinary.uploader.upload(image, {
                folder: "chat-app",
            });
            imageUrl = uploadedImage.secure_url;
        }
        const newMessage = new Message({
            senderId: senderId,
            receiverId,
            text,
            image: imageUrl
        });
        await newMessage.save();


       // emit socket event to receiver for real-time message update
        const receiverSocketId = getReceiverSocketId(receiverId);
        if(receiverSocketId){
            io.to(receiverSocketId).emit('newMessage', newMessage);
        }
        
        res.status(201).json(newMessage);
    } catch (error) {
        console.log("error ", error)
        return res.status(500).json({error: "Server Error", message:error.message});
    }   
};