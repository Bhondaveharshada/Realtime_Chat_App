import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();    

export const generateToken = (user,res) => {
    const token =  jwt.sign({id:user._id, email:user.email}, process.env.JWT_SECRET, {expiresIn: '3d'});
    res.cookie('token', token, {
        maxAge:3 * 24 * 60 * 60 * 1000, // 3 day
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production' // Set secure flag in production
     });
    return token;
}