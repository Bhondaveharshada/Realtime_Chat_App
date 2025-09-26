import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";

export const register = async (req, res) => {
    const { fullName, email, password } = req.body;
    try {
        if(!fullName || !email || !password){
            return res.status(400).json({ message: "Please provide all required fields" });
        }
        if(password.length < 6){
            return res.status(400).json({ message: "Password must be at least 6 characters long" });
        }
        const user = await User.findOne({ email });
        if(user){
            return res.status(400).json({ message: "email already exists" });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new User({
            fullName,
            email,
            password: hashedPassword
        });
       
        if(newUser){
            //generate jwt token    
            generateToken(newUser, res);
            await newUser.save();
            return res.status(201).json({message: "User Registered Successfully",  user: newUser });
        }else{
            return res.status(400).json({ message: "Invalid user data" });
        }
       
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

export const login = async(req, res) =>{
    const { email, password } = req.body;
    try {
        if(!email || !password){
            return res.status(400).json({ message: "Please provide all required fields" });
        }
        const user = await User.findOne({ email });
        if(user){
            const isMatch = await bcrypt.compare(password, user.password);
            if(isMatch){
                //generate jwt token    
                generateToken(user, res);                
                return res.status(200).json({ message: "User Logedin", user });
            }else{
                return res.status(400).json({ message: "Invalid credentials" });
            }
        }
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

export const logout = (req, res) => {
    try {
        res.cookie('token',"",{maxAge: 0} );
       return res.status(200).json({ message: "User logged out" });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}

export const updateProfile = async (req, res) => {
    try {
        const { profilePic } = req.body;  
        const user = await User.findById(req.user.id);
        if(!profilePic){
            return res.status(400).json({ message: "Please provide profile picture" });
        }
        await cloudinary.uploader.destroy(user.public_id); // Delete previous image from Cloudinary
        const result = await cloudinary.uploader.upload(profilePic, {
            folder: 'profile_pics', 
            width: 150,
            crop: "scale"
        });  
        const updatedUser = await User.findByIdAndUpdate(req.user.id, {
            profilePic: result.secure_url,
            public_id: result.public_id
        }, { new: true }).select('-password');
        return res.status(200).json({ message: "Profile updated successfully", user: updatedUser });
       
    }
    catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
}
        
        
        
        
        
        