
import { useState } from "react";
import axios from "axios";
import Layout from "../../components/Layout/Layout";
import {
  UserRound,
  Lock,
  Bell,
  Save,
  ShieldCheck,
} from "lucide-react";

export default function Settings() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const role = user?.role?.toLowerCase() || "candidate";
  const isCandidate = role === "candidate";

  const updateProfile = async () => {
    try {
      setSaving(true);
      setMessage("");
      setError("");

      const response = await axios.put(
        `http://127.0.0.1:8000/settings/profile/${user.id}`,
        { name, email }
      );

      const updatedUser = response.data.user;
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setName(updatedUser.name);
      setEmail(updatedUser.email);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const updatePassword = async () => {
    try {
      setMessage("");
      setError("");

      if (newPassword.length < 8) {
        setError("New password must contain at least 8 characters.");
        return;
      }

      if (newPassword !== confirmPassword) {
        setError("New passwords do not match.");
        return;
      }

      setSaving(true);

      const response = await axios.put(
        `http://127.0.0.1:8000/settings/password/${user.id}`,
        {
          current_password: currentPassword,
          new_password: newPassword,
        }
      );

      setMessage(response.data.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to change password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">

        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Settings
          </h1>
          <p className="text-gray-500 mt-2">
            Manage your account, security and preferences.
          </p>
          <span className="inline-block mt-3 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold capitalize">
            {role} account
          </span>
        </div>

        {message && (
          <div className="bg-green-50 text-green-700 p-4 rounded-lg">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* PROFILE SETTINGS */}
        <section className="bg-white border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <UserRound className="text-blue-600" size={24} />
            <div>
              <h2 className="text-xl font-bold">Profile Information</h2>
              <p className="text-gray-500 text-sm">
                Update your personal account details.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your email"
              />
            </div>

            <button
              onClick={updateProfile}
              disabled={saving || !user?.id}
              className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </section>

        {/* PASSWORD SETTINGS */}
        <section className="bg-white border rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <ShieldCheck className="text-green-600" size={24} />
            <div>
              <h2 className="text-xl font-bold">Security & Password</h2>
              <p className="text-gray-500 text-sm">
                Keep your account secure.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              className="w-full border rounded-lg px-4 py-3"
            />

            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (minimum 8 characters)"
              className="w-full border rounded-lg px-4 py-3"
            />

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full border rounded-lg px-4 py-3"
            />

            <button
              onClick={updatePassword}
              disabled={saving || !user?.id}
              className="bg-gray-900 text-white px-5 py-3 rounded-lg hover:bg-gray-700 disabled:opacity-50"
            >
              Change Password
            </button>
          </div>
        </section>

        {/* ROLE-SPECIFIC SETTINGS */}
        {isCandidate ? (
          <section className="bg-white border rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <Bell className="text-purple-600" size={24} />
              <h2 className="text-xl font-bold">Candidate Preferences</h2>
            </div>
            <p className="text-gray-500 text-sm">
              Manage your job search and resume preferences.
            </p>
            <div className="mt-4 space-y-2 text-gray-700">
              <p>• Job alert preferences</p>
              <p>• Resume visibility preferences</p>
              <p>• Application update notifications</p>
            </div>
          </section>
        ) : (
          <section className="bg-white border rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <Bell className="text-purple-600" size={24} />
              <h2 className="text-xl font-bold">Recruiter Preferences</h2>
            </div>
            <p className="text-gray-500 text-sm">
              Manage your recruitment workspace preferences.
            </p>
            <div className="mt-4 space-y-2 text-gray-700">
              <p>• New application notifications</p>
              <p>• Shortlisting notifications</p>
              <p>• Interview update notifications</p>
            </div>
          </section>
        )}

      </div>
    </Layout>
  );
}
