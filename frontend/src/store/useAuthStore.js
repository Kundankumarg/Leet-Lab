
import { create } from "zustand";
import { axiosInstance } from "../lib/axios.jsx";
import toast from "react-hot-toast";

export const useAuthStore = create((set, get) => ({
    authUser: null,
    isSigninUp: false,
    isLoggingIn: false,
    isCheckingAuth: false,
    isUpdatingProfile: false,

    checkAuth: async () => {
        set({ isCheckingAuth: true });

        try {
            const res = await axiosInstance.get("/auth/check");
            console.log("checkAuth response:", res.data);
            set({ authUser: res.data.user });
        } catch (error) {
            console.log("Error checking auth:", error);
            set({ authUser: null });
        } finally {
            set({ isCheckingAuth: false });
        }
    },

    signup: async (data) => {
        set({ isSigninUp: true });

        try {
            const res = await axiosInstance.post("/auth/register", data);
            set({ authUser: res.data.user });
            toast.success(res.data.message);
        } catch (error) {
            console.log("Error signing up", error);
            toast.error(error.response?.data?.message || "Error signing up");
        } finally {
            set({ isSigninUp: false });
        }
    },

    login: async (data) => {
        set({ isLoggingIn: true });

        try {
            const res = await axiosInstance.post("/auth/login", data);
            set({ authUser: res.data.user });
            toast.success(res.data.message);
        } catch (error) {
            console.log("Error logging in", error);
            toast.error(error.response?.data?.message || "Error logging in");
        } finally {
            set({ isLoggingIn: false });
        }
    },

    logout: async () => {
        try {
            await axiosInstance.post("/auth/logout");
            set({ authUser: null });
            toast.success("Logout successful");
        } catch (error) {
            console.log("Error logging out", error);
            toast.error("Error logging out");
        }
    },

    // Update profile name and email
    updateProfile: async (data) => {
        set({ isUpdatingProfile: true });

        try {
            const res = await axiosInstance.put("/auth/profile", data);

            set({ authUser: res.data.user });

            toast.success(res.data.message || "Profile updated successfully");

            return true;
        } catch (error) {
            console.error("Profile update error:", error);

            toast.error(
                error.response?.data?.message || "Profile update failed"
            );

            return false;
        } finally {
            set({ isUpdatingProfile: false });
        }
    },

    // Upload profile image
    updateProfileImage: async (file) => {
        const formData = new FormData();
        formData.append("image", file);

        try {
            const res = await axiosInstance.put(
                "/auth/profile/image",
                formData
            );

            set({ authUser: res.data.user });

            toast.success(res.data.message);

            return true;
        } catch (error) {
            console.error("Profile image upload error:", error);

            toast.error(
                error.response?.data?.message || "Image upload failed"
            );

            return false;
        }
    },
}));
