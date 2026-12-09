
import bcrypt from "bcryptjs";
import { db } from "../libs/db.js";
import { UserRole } from "../generated/prisma/index.js";
import jwt from "jsonwebtoken";

import cloudinary from "../libs/cloudinary.js";
import streamifier from "streamifier";


export const register = async (req, res) => {

    const { email, password, name } = req.body;

    try {

        if (!email || !password || !name) {
            return res.status(400).json({
                message: "All fields are required",
            });
        }

        const existingUser = await db.user.findUnique({
            where: {
                email: email.trim().toLowerCase(),
            },
        });

        if (existingUser && existingUser.id !== req.user.id) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await db.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: UserRole.USER
            }
        })

        const token = jwt.sign(
            { id: newUser.id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        )

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                role: newUser.role,
                image: newUser.image
            }
        })


    } catch (error) {
        console.error("Error in register user:", error);
        res.status(500).json({
            error: "register user failed"
        })


    }

}

export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await db.user.findUnique({
            where: {
                email
            }
        })

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            })
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid password"
            })
        }

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })

        res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                image: user.image
            }
        })

    } catch (error) {
        console.error("Error creating user:", error);
        res.status(500).json({
            error: "Error login user"
        })

    }

}

export const logout = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production",
        })

        res.status(200).json({
            success: true,
            message: "Logout successful"
        })

    } catch (error) {
        console.error("Error logging out user:", error);
        res.status(500).json({
            error: "Error logging out user"
        })
    }

}

export const check = async (req, res) => {
    try {
        const user = req.user;
        res.status(200).json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                image: user.image
            },
            message: "User is authenticated"
        })
    } catch (error) {
        console.error("Error checking auth status:", error);
        res.status(500).json({
            error: "Error checking auth status"
        })
    }
}



export const updateProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image",
            });
        }

        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "leet-lab/profile-images",
                    transformation: [
                        { width: 500, height: 500, crop: "limit" },
                    ],
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );

            streamifier.createReadStream(req.file.buffer).pipe(stream);
        });

        const updatedUser = await db.user.update({
            where: {
                id: req.user.id,
            },
            data: {
                image: uploadResult.secure_url,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                image: true,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Profile image updated successfully",
            user: updatedUser,
        });

    } catch (error) {
        console.error("Profile image upload error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to upload profile image",
        });
    }
};



export const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name?.trim() || !email?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required",
            });
        }

        const updatedUser = await db.user.update({
            where: {
                id: req.user.id,
            },
            data: {
                name: name.trim(),
                email: email.trim().toLowerCase(),
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                image: true,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser,
        });

    } catch (error) {
        console.error("Update profile error:", error);

        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "This email is already registered",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update profile",
        });
    }
};


