"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    function syncProfile() {
      setUsername(localStorage.getItem("whisperchef_user") || "");
      setEmail(localStorage.getItem("whisperchef_email") || "");
      setBio(localStorage.getItem("whisperchef_bio") || "");
      setAvatar(localStorage.getItem("whisperchef_avatar"));
    }
    syncProfile();
    window.addEventListener('storage', syncProfile);
    return () => window.removeEventListener('storage', syncProfile);
  }, []);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem("whisperchef_user", username);
    localStorage.setItem("whisperchef_email", email);
    localStorage.setItem("whisperchef_bio", bio);
    if (avatar) localStorage.setItem("whisperchef_avatar", avatar);
    // Dispatch custom event to trigger navbar/profile sync
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('profileUpdate'));
    }
    alert("Profile saved!");
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(file);
  }

  return (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-200 via-blue-100 to-purple-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-40 h-40 bg-gradient-to-tr from-pink-400 via-purple-400 to-blue-400 opacity-30 rounded-full blur-2xl dark:from-orange-700 dark:via-pink-700 dark:to-lime-700" />
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-gradient-to-tr from-blue-400 via-pink-400 to-purple-400 opacity-30 rounded-full blur-2xl dark:from-orange-700 dark:via-pink-700 dark:to-lime-700" />
      </div>
      <div className="relative z-10 max-w-md w-full mx-auto bg-white/70 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/60 dark:border-gray-700">
        <div className="flex items-center justify-between mb-8">
          <span className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-blue-500 to-purple-500 dark:from-orange-400 dark:via-pink-400 dark:to-lime-400 drop-shadow">Account</span>
          <button
            aria-label="Close"
            className="text-gray-400 hover:text-gray-600 text-2xl font-light focus:outline-none transition-transform hover:scale-125"
            onClick={() => window.history.back()}
          >
            &times;
          </button>
        </div>
        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex flex-col items-center mb-8">
            <label htmlFor="avatar" className="cursor-pointer group">
              <div className="w-24 h-24 rounded-full bg-white border-4 border-gradient-to-tr from-pink-400 via-blue-400 to-purple-400 shadow-lg flex items-center justify-center overflow-hidden animate-spin">
                {avatar ? (
                  <img src={avatar} alt="Avatar" className="object-cover w-full h-full" />
                ) : (
                  <span className="text-5xl text-gray-300">👤</span>
                )}
              </div>
              <input
                id="avatar"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
              <div className="absolute bottom-0 right-0 bg-gradient-to-r from-pink-400 to-purple-400 text-white text-xs px-2 py-1 rounded-full shadow group-hover:scale-105 transition-transform">Edit</div>
            </label>
          </div>
          <div>
            <label className="block font-bold text-lg text-gray-700 dark:text-orange-200 mb-1">Username</label>
            <input
              type="text"
              className="w-full border-2 border-blue-200 dark:border-orange-400 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-orange-400 bg-white/80 dark:bg-gray-800 shadow-sm text-lg dark:text-orange-100"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block font-bold text-lg text-gray-700 dark:text-orange-200 mb-1">Email</label>
            <input
              type="email"
              className="w-full border-2 border-blue-200 dark:border-orange-400 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-orange-400 bg-white/80 dark:bg-gray-800 shadow-sm text-lg dark:text-orange-100"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block font-bold text-lg text-gray-700 dark:text-orange-200 mb-1">Bio</label>
            <textarea
              className="w-full border-2 border-blue-200 dark:border-orange-400 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:focus:ring-orange-400 bg-white/80 dark:bg-gray-800 shadow-sm text-lg dark:text-orange-100 resize-none"
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={3}
              placeholder="Tell us about yourself..."
            />
          </div>
          <Button type="submit" className="w-full bg-gradient-to-r from-pink-400 via-blue-400 to-purple-400 text-black dark:text-white font-bold py-2 rounded-xl shadow-lg hover:from-pink-500 hover:to-purple-500 transition-all duration-200">Save Profile</Button>
        </form>
        <div className="flex flex-col items-center gap-2 mt-8">
          <span className="text-lg font-bold text-gray-700">Welcome, {username || 'Guest'}!</span>
          <span className="text-sm text-gray-500">Your personalized recipe profile</span>
        </div>
      </div>
      <style jsx>{`
        .animate-spin {
          animation: spin 6s linear infinite;
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
