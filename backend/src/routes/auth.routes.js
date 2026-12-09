import express from "express"
import {
    register,
    login,
    logout,
    check,
    updateProfileImage,
    updateProfile
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middleware/middleware.js"
import { upload } from "../middleware/upload.middleware.js";

const authRoute = express.Router()

authRoute.post("/register",register)

authRoute.post("/login",login)

authRoute.post("/logout",authMiddleware,logout)

authRoute.get("/check",authMiddleware,check)

authRoute.put("/profile", authMiddleware, updateProfile);


authRoute.put(
    "/profile/image",
    authMiddleware,
    upload.single("image"),
    updateProfileImage
);

export default authRoute;