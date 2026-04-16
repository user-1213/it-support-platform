import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X, Save, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function AgentManagement() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAgent, setEditingAgent] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'agent',
    agent_id: '',
    skills: [],
    skillInput: '',
  });

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { role: 'agent' } });
      const allUsers = res.data;
      setAgents(allUsers.filter(u => u.role === 'agent'));
    } catch (err) {
      setError('Failed to fetch agents');
    }
    setLoading(false);
  };

  const handleOpenModal = (agent = null) => {
    if (agent) {
      setEditingAgent(agent);
      setFormData({
        name: agent.name,
        email: agent.email,
        password: '',
        confirmPassword: '',
        role: 'agent',
        agent_id: agent.agent_id,
        skills: agent.skills || [],
        skillInput: '',
      });
    } else {
      setEditingAgent(null);
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'agent',
        agent_id: '',
        skills: [],
        skillInput: '',
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingAgent(null);
    setError('');
  };

  const handleAddSkill = () => {
    const trimmedSkill = formData.skillInput.trim();
    if (trimmedSkill && !formData.skills.includes(trimmedSkill)) {
      setFormData({
        ...formData,
        skills: [...formData.skills, trimmedSkill],
        skillInput: '',
      });
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(s => s !== skillToRemove),
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (!formData.name || !formData.email || !formData.agent_id) {
        throw new Error('All fields are required');
      }

      if (formData.skills.length === 0) {
        throw new Error('At least one skill is required');
      }

      if (!editingAgent && !formData.password) {
        throw new Error('Password is required for new agents');
      }

      if (formData.password && formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      if (!editingAgent) {
        // Create new agent
        const res = await api.post('/users', {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: 'agent',
          agent_id: formData.agent_id,
          skills: formData.skills,
        });
        setAgents([...agents, res.data]);
        setMessage('Agent created successfully!');
      } else {
        // Update agent
        const res = await api.patch(`/users/${editingAgent._id}`, {
          name: formData.name,
          agent_id: formData.agent_id,
          skills: formData.skills,
        });
        setAgents(agents.map(a => (a._id === editingAgent._id ? res.data : a)));
        setMessage('Agent updated successfully!');
      }

      setTimeout(() => setMessage(''), 3000);
      handleCloseModal();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleDelete = async (agentId) => {
    if (!window.confirm('Are you sure you want to delete this agent?')) return;

    try {
      await api.delete(`/users/${agentId}`);
      setAgents(agents.filter(a => a._id !== agentId));
      setMessage('Agent deleted successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to delete agent');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <p className="text-slate-400">Loading agents...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Agent Management</h2>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition"
        >
          <Plus size={18} /> New Agent
        </button>
      </div>

      {message && (
        <div className="mb-6 bg-emerald-900/30 border border-emerald-700 text-emerald-300 px-4 py-3 rounded-lg flex items-center justify-between">
          {message}
          <button onClick={() => setMessage('')}>
            <X size={18} />
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg flex items-center justify-between">
          {error}
          <button onClick={() => setError('')}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-700 border-b border-slate-600">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Email</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Agent ID</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Skills</th>
              <th className="px-6 py-3 text-left text-sm font-semibold">Workload</th>
              <th className="px-6 py-3 text-right text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {agents.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                  No agents found. Click "New Agent" to create one.
                </td>
              </tr>
            ) : (
              agents.map((agent) => (
                <tr key={agent._id} className="border-b border-slate-700 hover:bg-slate-700/50 transition">
                  <td className="px-6 py-4">
                    <span className="font-medium">{agent.name}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-400">{agent.email}</td>
                  <td className="px-6 py-4 font-mono text-blue-400">{agent.agent_id}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {(agent.skills || []).slice(0, 2).map((skill) => (
                        <span key={skill} className="px-2 py-1 text-xs bg-blue-600 text-white rounded">
                          {skill}
                        </span>
                      ))}
                      {(agent.skills || []).length > 2 && (
                        <span className="px-2 py-1 text-xs bg-slate-700 text-slate-300 rounded">
                          +{(agent.skills || []).length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 text-sm bg-slate-700 rounded-full">{agent.workload || 0} tickets</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleOpenModal(agent)}
                      className="p-2 text-slate-400 hover:text-blue-400 transition mr-2"
                      title="Edit"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(agent._id)}
                      className="p-2 text-slate-400 hover:text-red-400 transition"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">
                {editingAgent ? 'Edit Agent' : 'Create New Agent'}
              </h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-white">
                <X size={24} />
              </button>
            </div>

            {error && (
              <div className="mb-4 bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg flex items-center gap-2 text-sm">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                  placeholder="Jane Smith"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={editingAgent}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition disabled:opacity-50"
                  placeholder="agent@company.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-1">Agent ID</label>
                <input
                  type="text"
                  value={formData.agent_id}
                  onChange={(e) => setFormData({ ...formData, agent_id: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                  placeholder="AGT-001"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-2">Skills</label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={formData.skillInput}
                    onChange={(e) => setFormData({ ...formData, skillInput: e.target.value })}
                    onKeyPress={handleKeyPress}
                    className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                    placeholder="e.g., Network"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition"
                  >
                    Add
                  </button>
                </div>

                {formData.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map((skill) => (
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

              {!editingAgent && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-1">Password</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                      placeholder="Enter password"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-1">Confirm Password</label>
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:outline-none transition"
                      placeholder="Confirm password"
                    />
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition"
                >
                  <Save size={16} /> {editingAgent ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
