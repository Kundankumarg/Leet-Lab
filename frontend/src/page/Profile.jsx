
import React, { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  User,
  Shield,
  Image,
  Camera,
  Upload,
  X,
  Pencil,
  Save,
} from "lucide-react";

import { useAuthStore } from "../store/useAuthStore";
import ProfileSubmission from "../components/ProfileSubmission";
import ProblemSolvedByUser from "../components/ProblemSolvedByUser";
import PlaylistProfile from "../components/PlaylistProfile";

const Profile = () => {
  const {
    authUser,
    updateProfileImage,
    updateProfile,
    isUpdatingProfile,
  } = useAuthStore();

  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // Edit profile states
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!selectedFile) {
      setPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  useEffect(() => {
    if (authUser) {
      setName(authUser.name || "");
      setEmail(authUser.email || "");
    }
  }, [authUser]);

  if (!authUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200">
        <span className="loading loading-spinner loading-lg text-primary"></span>
        <p className="ml-3">Loading profile...</p>
      </div>
    );
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || uploading) return;

    setUploading(true);
    setError("");

    try {
      const success = await updateProfileImage(selectedFile);

      if (success) {
        setSelectedFile(null);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    } finally {
      setUploading(false);
    }
  };

  const cancelSelection = () => {
    setSelectedFile(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Enable edit mode
  const handleEdit = () => {
    setName(authUser.name || "");
    setEmail(authUser.email || "");
    setIsEditing(true);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setName(authUser.name || "");
    setEmail(authUser.email || "");
    setIsEditing(false);
  };

  // Save profile
  const handleSaveProfile = async (event) => {
    event.preventDefault();

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }

    setError("");

    const success = await updateProfile({
      name: name.trim(),
      email: email.trim(),
    });

    if (success) {
      setIsEditing(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 py-10 px-4 md:px-8">
      {/* Header */}
      <div className="max-w-4xl mx-auto flex items-center gap-3 mb-6">
        <Link to="/" className="btn btn-circle btn-ghost">
          <ArrowLeft className="w-5 h-5" />
        </Link>

        <h1 className="text-3xl font-bold text-primary">
          Profile
        </h1>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">

            {/* Profile Header */}
            <div className="flex flex-col md:flex-row items-center gap-6">

              {/* Avatar */}
              <div className="flex flex-col items-center gap-3">
                <div className="avatar placeholder">
                  <div className="bg-neutral text-neutral-content rounded-full w-28 h-28 ring ring-primary ring-offset-base-100 ring-offset-2">
                    {preview || authUser.image ? (
                      <img
                        src={preview || authUser.image}
                        alt={authUser.name || "User"}
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-3xl">
                        {authUser.name
                          ? authUser.name.charAt(0).toUpperCase()
                          : "U"}
                      </span>
                    )}
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleImageChange}
                />

                <button
                  type="button"
                  className="btn btn-sm btn-outline btn-primary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  <Camera className="w-4 h-4" />
                  Choose Photo
                </button>

                <p className="text-xs text-base-content/60">
                  JPG, PNG, WEBP • Max 5 MB
                </p>
              </div>

              {/* Name and Role */}
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-bold">
                  {authUser.name || "User"}
                </h2>

                <div className="badge badge-primary mt-2">
                  {authUser.role || "USER"}
                </div>

                {selectedFile && (
                  <div className="flex flex-wrap gap-2 mt-4 justify-center md:justify-start">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={handleUpload}
                      disabled={uploading}
                    >
                      {uploading ? (
                        <>
                          <span className="loading loading-spinner loading-xs"></span>
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          Upload Photo
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={cancelSelection}
                      disabled={uploading}
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                )}

                {error && (
                  <p className="text-error text-sm mt-3">
                    {error}
                  </p>
                )}
              </div>
            </div>

            <div className="divider"></div>

            {/* User Information */}
            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="space-y-5">

                <div>
                  <label className="label">
                    <span className="label-text font-semibold">
                      Full Name
                    </span>
                  </label>

                  <input
                    type="text"
                    className="input input-bordered w-full"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="label">
                    <span className="label-text font-semibold">
                      Email Address
                    </span>
                  </label>

                  <input
                    type="email"
                    className="input input-bordered w-full"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {error && (
                  <p className="text-error text-sm">{error}</p>
                )}

                <div className="flex flex-wrap gap-3 justify-end">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={handleCancelEdit}
                    disabled={isUpdatingProfile}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isUpdatingProfile}
                  >
                    {isUpdatingProfile ? (
                      <>
                        <span className="loading loading-spinner loading-sm"></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  {/* Email */}
                  <div className="stat bg-base-200 rounded-box">
                    <div className="stat-figure text-primary">
                      <Mail className="w-8 h-8" />
                    </div>
                    <div className="stat-title">Email</div>
                    <div className="stat-value text-lg break-all">
                      {authUser.email || "Not available"}
                    </div>
                  </div>

                  {/* User ID */}
                  <div className="stat bg-base-200 rounded-box">
                    <div className="stat-figure text-primary">
                      <User className="w-8 h-8" />
                    </div>
                    <div className="stat-title">User ID</div>
                    <div className="stat-value text-sm break-all">
                      {authUser.id || "Not available"}
                    </div>
                  </div>

                  {/* Role */}
                  <div className="stat bg-base-200 rounded-box">
                    <div className="stat-figure text-primary">
                      <Shield className="w-8 h-8" />
                    </div>
                    <div className="stat-title">Role</div>
                    <div className="stat-value text-lg">
                      {authUser.role || "USER"}
                    </div>
                    <div className="stat-desc">
                      {authUser.role === "ADMIN"
                        ? "Full system access"
                        : "Limited access"}
                    </div>
                  </div>

                  {/* Profile Image */}
                  <div className="stat bg-base-200 rounded-box">
                    <div className="stat-figure text-primary">
                      <Image className="w-8 h-8" />
                    </div>
                    <div className="stat-title">Profile Image</div>
                    <div className="stat-value text-lg">
                      {authUser.image ? "Uploaded" : "Not Set"}
                    </div>
                    <div className="stat-desc">
                      {authUser.image
                        ? "Image available"
                        : "No profile image uploaded"}
                    </div>
                  </div>
                </div>

                <div className="card-actions justify-end mt-6">
                  <button
                    className="btn btn-outline btn-primary"
                    onClick={handleEdit}
                  >
                    <Pencil className="w-4 h-4" />
                    Edit Profile
                  </button>

                  <button
                    className="btn btn-primary"
                    disabled
                  >
                    Change Password
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* User Activity Sections */}
        <div className="mt-8 space-y-8">
          <ProfileSubmission />
          <ProblemSolvedByUser />
          <PlaylistProfile />
        </div>
      </div>
    </div>
  );
};

export default Profile;
