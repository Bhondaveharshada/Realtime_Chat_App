import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protectRoute = async (req, res, next) => {
    try {
    const token = req.cookies.token || '';  
    if(!token){
        return res.status(401).json({ message: "No token, authorization denied" });
    }
    
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        next();
    } catch (error) {
        return res.status(401).json({ message: "Token is not valid" });
    }   
};


export const chekAuth = async (req, res, next) => {
    try {
      res.status(200).json({ message: "User is authenticated", user: req.user });
      }  catch (error) {
        return res.status(500).json({ message: "Error in checkAuth ", error: error.message });
    }
};