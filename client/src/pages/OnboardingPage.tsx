import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Target, Briefcase, Plus, X, Check, Save } from 'lucide-react';

export const OnboardingPage: React.FC = () => {
  const { profile, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [targetRole, setTargetRole] = useState(profile?.target_role || 'Full Stack Engineer');
  const [experienceLevel, setExperienceLevel] = useState<'Entry' | 'Junior' | 'Mid' | 'Senior'>(
    profile?.experience_level || 'Entry'
  );
  const [careerGoals, setCareerGoals] = useState(profile?.career_goals || '');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>(profile?.skills || ['React', 'TypeScript', 'Node.js', 'SQL']);
  const [companyInput, setCompanyInput] = useState('');
  const [targetCompanies, setTargetCompanies] = useState<string[]>(
    profile?.target_companies || ['Stripe', 'Vercel', 'Linear']
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleAddCompany = () => {
    if (companyInput.trim() && !targetCompanies.includes(companyInput.trim())) {
      setTargetCompanies([...targetCompanies, companyInput.trim()]);
      setCompanyInput('');
    }
  };

  const handleRemoveCompany = (company: string) => {
    setTargetCompanies(targetCompanies.filter((c) => c !== company));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      full_name: fullName,
      target_role: targetRole,
      experience_level: experienceLevel,
      skills,
      target_companies: targetCompanies,
      career_goals: careerGoals,
    });

    setSavedSuccess(true);
    setTimeout(() => {
      navigate('/dashboard');
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Student Profile Setup</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">Configure Your Career Pilot</h1>
          <p className="text-sm text-slate-400">
            Personalize your target engineering role, key skills, and dream companies to customize Gemini AI question prompts.
          </p>
        </div>

        {savedSuccess && (
          <div className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-sm font-semibold flex items-center space-x-2 animate-bounce">
            <Check className="w-4 h-4" />
            <span>Profile Saved! Redirecting...</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-4">
            <User className="w-5 h-5 text-indigo-400" />
            <span>Basic Identity & Level</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Johnson"
                className="w-full px-4 py-3 rounded-xl glass-input text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Target Specialization
              </label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-4 py-3 rounded-xl glass-input text-white text-sm bg-slate-900"
              >
                <option value="Frontend Engineer">Frontend Engineer</option>
                <option value="Backend Engineer">Backend Engineer</option>
                <option value="Full Stack Engineer">Full Stack Engineer</option>
                <option value="System Design Specialist">System Design Specialist</option>
                <option value="Data & SQL Engineer">Data & SQL Engineer</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Experience Level
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value as any)}
                className="w-full px-4 py-3 rounded-xl glass-input text-white text-sm bg-slate-900"
              >
                <option value="Entry">Entry Level / Undergraduate Student</option>
                <option value="Junior">Junior Engineer (0 - 2 YOE)</option>
                <option value="Mid">Mid-Level Software Engineer (2 - 4 YOE)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Primary Career Goal
              </label>
              <input
                type="text"
                value={careerGoals}
                onChange={(e) => setCareerGoals(e.target.value)}
                placeholder="e.g. Master system design & land junior developer job"
                className="w-full px-4 py-3 rounded-xl glass-input text-white text-sm"
              />
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-4">
            <Target className="w-5 h-5 text-indigo-400" />
            <span>Key Technologies & Tech Stack</span>
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Add Primary Skills
            </label>
            <div className="flex space-x-2 mb-4">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                placeholder="e.g. Docker, GraphQL, Redis, Next.js"
                className="flex-1 px-4 py-2.5 rounded-xl glass-input text-white text-sm"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition-all flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-indigo-400 hover:text-rose-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 space-y-6">
          <h2 className="text-lg font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-4">
            <Briefcase className="w-5 h-5 text-indigo-400" />
            <span>Target Tech Companies</span>
          </h2>

          <div>
            <div className="flex space-x-2 mb-4">
              <input
                type="text"
                value={companyInput}
                onChange={(e) => setCompanyInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCompany())}
                placeholder="e.g. Google, Airbnb, Coinbase, Early Startups"
                className="flex-1 px-4 py-2.5 rounded-xl glass-input text-white text-sm"
              />
              <button
                type="button"
                onClick={handleAddCompany}
                className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl text-sm transition-all flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {targetCompanies.map((company) => (
                <span
                  key={company}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-purple-500/10 text-purple-300 border border-purple-500/20 text-xs font-semibold"
                >
                  <span>{company}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCompany(company)}
                    className="text-purple-400 hover:text-rose-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 rounded-xl font-semibold text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:bg-slate-800 text-sm"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-8 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2 text-sm"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
};
