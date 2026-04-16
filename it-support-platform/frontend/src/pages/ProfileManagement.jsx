import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Save, X, Plus, Eye, EyeOff } from 'lucide-react';

export default function ProfileManagement() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(user || {});
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Form states
  const [name, setName] = useState(profile.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState(profile.skills || []);

  useEffect(() => {
    setName(profile.name || '');
    setSkills(profile.skills || []);
  }, [profile]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (!name.trim()) {
        throw new Error('Name cannot be empty');
      }

      const { data } = await api.patch('/users/profile/update', { name });
      setProfile(data);
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (!currentPassword || !newPassword || !confirmPassword) {
        throw new Error('All password fields are required');
      }

      if (newPassword !== confirmPassword) {
        throw new Error('New passwords do not match');
      }

      if (newPassword.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      await api.patch('/users/profile/change-password', {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMessage('Password changed successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = () => {
    const trimmedSkill = skillInput.trim();
    if (trimmedSkill && !skills.includes(trimmedSkill)) {
      setSkills([...skills, trimmedSkill]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleUpdateSkills = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (skills.length === 0) {
        throw new Error('At least one skill is required');
      }

      const { data } = await api.patch('/users/profile/update-skills', { skills });
      setProfile(data);
      setMessage('Skills updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update skills');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="text-blue-400 hover:text-blue-300 mb-4"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold mb-2">Profile Management</h1>
          <p className="text-slate-400">Manage your account settings and preferences</p>
        </div>

        {/* Messages */}
        {message && (
          <div className="mb-6 bg-emerald-900/30 border border-emerald-700 text-emerald-300 px-4 py-3 rounded-lg flex items-center justify-between">
            {message}
            <button onClick={() => setMessage('')} className="text-emerald-300 hover:text-emerald-200">
              <X size={18} />
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg flex items-center justify-between">
            {error}
            <button onClick={() => setError('')} className="text-red-300 hover:text-red-200">
              <X size={18} />
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-slate-700">
          <button
            onClick={() => setActiveTab('info')}
            className={`px-4 py-3 font-semibold border-b-2 transition ${
              activeTab === 'info'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-300'
            }`}
          >
            Personal Info
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`px-4 py-3 font-semibold border-b-2 transition ${
              activeTab === 'password'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-300'
            }`}
          >
            Security
          </button>
          {profile.role === 'agent' && (
            <button
              onClick={() => setActiveTab('skills')}
              className={`px-4 py-3 font-semibold border-b-2 transition ${
                activeTab === 'skills'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-slate-400 hover:text-slate-300'
              }`}
            >
              Skills
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="bg-slate-800 rounded-xl p-8 border border-slate-700">
          {/* Personal Info Tab */}
          {activeTab === 'info' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Personal Information</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">Email</label>
                    <input
                      type="email"
                      value={profile.email || ''}
                      disabled
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-400 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">Role</label>
                    <input
                      type="text"
                      value={profile.role?.charAt(0).toUpperCase() + profile.role?.slice(1) || ''}
                      disabled
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-400 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                      {profile.role === 'employee' ? 'Employee ID' : profile.role === 'agent' ? 'Agent ID' : 'Admin ID'}
                    </label>
                    <input
                      type="text"
                      value={
                        profile.role === 'employee'
                          ? profile.emp_id || ''
                          : profile.role === 'agent'
                          ? profile.agent_id || ''
                          : profile.admin_id || ''
                      }
                      disabled
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-slate-400 cursor-not-allowed"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 rounded-lg font-semibold transition"
                >
                  <Save size={18} />
                  {loading ? 'Updating...' : 'Update Profile'}
                </button>
              </form>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'password' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Change Password</h2>
              <form onSubmit={handleChangePassword} className="space-y-6 max-w-md">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Current Password</label>
                  <div className="relative">
                    <input
                      type={showPasswords ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords(!showPasswords)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                    >
                      {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">New Password</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Confirm New Password</label>
                  <input
                    type={showPasswords ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 rounded-lg font-semibold transition"
                >
                  <Save size={18} />
                  {loading ? 'Updating...' : 'Change Password'}
                </button>
              </form>
            </div>
          )}

          {/* Skills Tab (Agents only) */}
          {activeTab === 'skills' && profile.role === 'agent' && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Manage Skills</h2>
              <form onSubmit={handleUpdateSkills} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">Add Skills</label>
                  <div className="flex gap-2 mb-4">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                      placeholder="e.g., Network, Hardware, Email"
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold flex items-center gap-2 transition"
                    >
                      <Plus size={18} /> Add
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">Press Enter or click Add to add skills one by one</p>
                </div>

                {/* Skills Display */}
                {skills.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-300 mb-3">Current Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <div
                          key={skill}
                          className="bg-blue-600 text-white px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="hover:text-red-200 transition"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || skills.length === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 rounded-lg font-semibold transition"
                >
                  <Save size={18} />
                  {loading ? 'Updating...' : 'Save Skills'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
