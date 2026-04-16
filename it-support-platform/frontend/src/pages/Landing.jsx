import { Link } from 'react-router-dom';
import { LogIn, Headphones, Zap, Users, BarChart3, Shield, Lightbulb, Clock, Brain, Ticket } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      {/* Navigation */}
      <nav className="border-b border-blue-800/30 backdrop-blur-sm bg-slate-900/80 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Ticket className="text-blue-400" size={28} />
            <span className="font-bold text-xl">SupportFlow</span>
          </div>
          <div className="flex gap-3">
            <Link to="/login" className="px-4 py-2 text-slate-300 hover:text-white transition">
              Sign In
            </Link>
            <Link to="/signup" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-20">
          <div className="inline-block mb-6 px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-full">
            <span className="text-blue-400 text-sm font-semibold">✨ AI-Powered Ticketing System</span>
          </div>
          <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
            Intelligent IT Support
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-8">
            Streamline your IT helpdesk with AI-driven ticket classification, intelligent agent routing, and instant AI-powered support. Resolve issues faster.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/login" className="flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition shadow-lg shadow-blue-500/25">
              <LogIn size={20} /> Get Started
            </Link>
            <Link to="/support" className="flex items-center gap-2 px-8 py-4 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold transition border border-slate-600">
              <Headphones size={20} /> Request Support
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="mb-24">
          <h2 className="text-4xl font-bold text-center mb-12">Powerful Features</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Feature Cards */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 hover:border-blue-500/50 transition group">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition">
                  <Brain size={24} className="text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">AI-Powered Classification</h3>
                  <p className="text-slate-400">Automatic ticket categorization and priority prediction using advanced ML models.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 hover:border-blue-500/50 transition group">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-cyan-500/20 rounded-lg group-hover:bg-cyan-500/30 transition">
                  <Lightbulb size={24} className="text-cyan-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">RAG-Based AI Assistant</h3>
                  <p className="text-slate-400">Retrieval Augmented Generation with FAISS for contextual and accurate AI responses.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 hover:border-blue-500/50 transition group">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-emerald-500/20 rounded-lg group-hover:bg-emerald-500/30 transition">
                  <Users size={24} className="text-emerald-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Smart Agent Routing</h3>
                  <p className="text-slate-400">Automatically route tickets to the most qualified agents based on skills and workload.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 hover:border-blue-500/50 transition group">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-purple-500/20 rounded-lg group-hover:bg-purple-500/30 transition">
                  <BarChart3 size={24} className="text-purple-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Real-Time Analytics</h3>
                  <p className="text-slate-400">Comprehensive dashboards with SLA tracking, resolution rates, and performance metrics.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 hover:border-blue-500/50 transition group">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-500/20 rounded-lg group-hover:bg-orange-500/30 transition">
                  <Clock size={24} className="text-orange-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">SLA Management</h3>
                  <p className="text-slate-400">Automated SLA deadlines based on priority with instant escalation alerts.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 hover:border-blue-500/50 transition group">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-red-500/20 rounded-lg group-hover:bg-red-500/30 transition">
                  <Shield size={24} className="text-red-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg mb-2">Role-Based Access</h3>
                  <p className="text-slate-400">Secure, role-based authentication with JWT tokens for employees, agents, and admins.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-24">
          <h2 className="text-4xl font-bold text-center mb-12">How It Works</h2>
          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-xl p-12">
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 mb-4 font-bold text-lg">1</div>
                <h3 className="font-semibold mb-2">Create Ticket</h3>
                <p className="text-slate-400 text-sm">Submit your IT issue with a description</p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-cyan-600 mb-4 font-bold text-lg">2</div>
                <h3 className="font-semibold mb-2">AI Analysis</h3>
                <p className="text-slate-400 text-sm">AI classifies and suggests solutions instantly</p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-600 mb-4 font-bold text-lg">3</div>
                <h3 className="font-semibold mb-2">Smart Routing</h3>
                <p className="text-slate-400 text-sm">Ticket routed to best-fit agent automatically</p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-600 mb-4 font-bold text-lg">4</div>
                <h3 className="font-semibold mb-2">Resolution</h3>
                <p className="text-slate-400 text-sm">Issue resolved with tracked feedback</p>
              </div>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Support?</h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            Join thousands of companies using SupportFlow to deliver faster, smarter IT support.
          </p>
          <Link to="/signup" className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 rounded-lg font-semibold transition shadow-lg shadow-blue-500/25">
            <Zap size={20} /> Create Your Account Today
          </Link>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-700 pt-12 mt-12 text-center text-slate-500 text-sm">
          <p>© 2026 SupportFlow. AI-Powered IT Support Platform.</p>
          <p className="mt-2">Empowering teams with intelligent ticket management and resolution.</p>
        </div>
      </div>
    </div>
  );
}
