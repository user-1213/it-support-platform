import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { X } from 'lucide-react';

export default function Signup() {
  const [role, setRole] = useState('employee');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [empId, setEmpId] = useState('');
  const [agentId, setAgentId] = useState('');
  const [adminId, setAdminId] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signup } = useAuth();
  const navigate = useNavigate();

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

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);

    try {
      // Validation
      if (!name || !email || !password || !confirmPassword) {
        throw new Error('All basic fields are required');
      }

      if (password !== confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      if (!email.endsWith('@gmail.com') && !email.endsWith('@company.com')) {
        throw new Error('Email must be @gmail.com or @company.com');
      }

      if (role === 'employee' && !empId) {
        throw new Error('Employee ID is required');
      }

      if (role === 'agent' && !agentId) {
        throw new Error('Agent ID is required');
      }

      if (role === 'agent' && skills.length === 0) {
        throw new Error('At least one skill is required for agents');
      }

      if (role === 'admin' && !adminId) {
        throw new Error('Admin ID is required');
      }

      const signupData = {
        name,
        email,
        password,
        confirmPassword,
        role,
        ...(role === 'employee' && { emp_id: empId }),
        ...(role === 'agent' && { agent_id: agentId, skills }),
        ...(role === 'admin' && { admin_id: adminId })
      };

      await signup(signupData);

      // Navigate based on role
      if (role === 'admin') navigate('/admin');
      else if (role === 'agent') navigate('/agent');
      else navigate('/dashboard');
    } catch (e) {
      setErr(e.response?.data?.error || e.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 rounded-xl p-8 shadow-xl">
        <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
        <p className="text-slate-400 text-sm mb-6">Join our support platform</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role Selection */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Select Role</label>
            <select 
              value={role} 
              onChange={e => {
                setRole(e.target.value);
                setEmpId('');
                setAgentId('');
                setAdminId('');
                setSkills([]);
                setSkillInput('');
              }}
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
            >
              <option value="employee">Employee</option>
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Full Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              required
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
              placeholder="John Doe"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Email</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
              placeholder="user@company.com or user@gmail.com"
            />
            <p className="text-xs text-slate-400 mt-1">@company.com or @gmail.com</p>
          </div>

          {/* Role-Specific Fields */}
          {role === 'employee' && (
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Employee ID</label>
              <input 
                type="text" 
                value={empId} 
                onChange={e => setEmpId(e.target.value)} 
                required
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                placeholder="EMP-001"
              />
            </div>
          )}

          {role === 'agent' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Agent ID</label>
                <input 
                  type="text" 
                  value={agentId} 
                  onChange={e => setAgentId(e.target.value)} 
                  required
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                  placeholder="AGT-001"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Add Skills</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={skillInput} 
                    onChange={e => setSkillInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                    placeholder="e.g., Network, Hardware, Email"
                  />
                  <button 
                    type="button"
                    onClick={handleAddSkill}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold text-white transition"
                  >
                    Add
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-1">Press Enter or click Add to add skills one by one</p>

                {/* Skills Display */}
                {skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {skills.map(skill => (
                      <div 
                        key={skill}
                        className="bg-blue-600 text-white px-3 py-1 rounded-full flex items-center gap-2 text-sm"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="hover:text-red-200 transition"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {role === 'admin' && (
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">Admin ID</label>
              <input 
                type="text" 
                value={adminId} 
                onChange={e => setAdminId(e.target.value)} 
                required
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                placeholder="ADM-001"
              />
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
              placeholder="Min. 6 characters"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Re-enter Password</label>
            <input 
              type="password" 
              value={confirmPassword} 
              onChange={e => setConfirmPassword(e.target.value)} 
              required
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
              placeholder="Confirm your password"
            />
          </div>

          {/* Error Message */}
          {err && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 text-sm px-4 py-3 rounded-lg">
              {err}
            </div>
          )}

          {/* Sign Up Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 rounded-lg font-semibold text-white transition"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Login Link */}
        <p className="mt-6 text-center text-slate-400 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
