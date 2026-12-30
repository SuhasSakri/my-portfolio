import { useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, Terminal, Cpu, Database, Wrench, Sparkles } from 'lucide-react';

export default function Skills() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = [
    { id: 'All', label: 'All Technologies', icon: <Layers size={16} /> },
    { id: 'Programming', label: 'Programming', icon: <Terminal size={16} /> },
    { id: 'Frontend', label: 'Frontend', icon: <Sparkles size={16} /> },
    { id: 'Backend', label: 'Backend', icon: <Cpu size={16} /> },
    { id: 'AI/ML', label: 'AI & Machine Learning', icon: <Sparkles size={16} /> },
    { id: 'Databases', label: 'Databases', icon: <Database size={16} /> },
    { id: 'Tools', label: 'Tools & Ecosystem', icon: <Wrench size={16} /> },
  ];

  const skillGroups = [
    {
      category: "Programming",
      title: "Programming Languages",
      icon: <Terminal className="text-neon-blue" size={24} />,
      skills: [
        { name: "Python", level: "Advanced", desc: "AI/ML pipelines, FastAPI, Flask, data preprocessing" },
        { name: "Java", level: "Advanced", desc: "Object-oriented software & data structures" },
        { name: "JavaScript", level: "Advanced", desc: "Full-stack React.js & Node.js applications" },
        { name: "SQL", level: "Proficient", desc: "Relational queries and prepared statements" },
        { name: "PHP", level: "Proficient", desc: "Server-side web apps, auth & MySQL integration" },
        { name: "C / C++", level: "Proficient", desc: "System fundamentals & algorithmic problem solving" },
      ]
    },
    {
      category: "Frontend",
      title: "Frontend Engineering",
      icon: <Sparkles className="text-neon-purple" size={24} />,
      skills: [
        { name: "React.js", level: "Advanced", desc: "Component architecture, hooks & interactive SPAs" },
        { name: "HTML5 & CSS3", level: "Advanced", desc: "Semantic markup, responsive layouts & animations" },
        { name: "Bootstrap", level: "Proficient", desc: "Responsive dashboards & UI component systems" },
        { name: "Vite", level: "Proficient", desc: "Frontend development and production builds" },
      ]
    },
    {
      category: "Backend",
      title: "Backend & APIs",
      icon: <Cpu className="text-neon-cyan" size={24} />,
      skills: [
        { name: "Node.js & Express.js", level: "Advanced", desc: "RESTful API design, JWT auth & bcrypt security" },
        { name: "FastAPI", level: "Advanced", desc: "High-performance Python AI/ML microservices" },
        { name: "Flask", level: "Proficient", desc: "REST API endpoints & ML model serving" },
        { name: "Microservices & REST", level: "Advanced", desc: "REST API integration & scalable service design" },
      ]
    },
    {
      category: "AI/ML",
      title: "AI & ML Integration",
      icon: <Sparkles className="text-amber-400" size={24} />,
      skills: [
        { name: "scikit-learn, XGBoost & LightGBM", level: "Advanced", desc: "Ticket classification and ensemble modeling" },
        { name: "TensorFlow & OpenCV", level: "Advanced", desc: "Dual-modal deep learning, OpenCV & Grad-CAM" },
        { name: "OpenAI Whisper & Groq API", level: "Advanced", desc: "Speech-to-text (WER/Levenshtein) & LLM inference" },
        { name: "Pandas & NumPy", level: "Advanced", desc: "Data preparation and feature engineering" },
      ]
    },
    {
      category: "Databases",
      title: "Database Design",
      icon: <Database className="text-emerald-400" size={24} />,
      skills: [
        { name: "MySQL", level: "Advanced", desc: "Relational schema design & SQL-safe prepared statements" },
        { name: "MongoDB Atlas", level: "Advanced", desc: "CRUD operations, aggregation pipelines & cloud state" },
      ]
    },
    {
      category: "Tools",
      title: "Tools & Platforms",
      icon: <Wrench className="text-sky-400" size={24} />,
      skills: [
        { name: "Git & GitHub", level: "Advanced", desc: "Version control & collaborative engineering workflows" },
        { name: "Postman & VS Code", level: "Advanced", desc: "REST API testing, debugging & development setup" },
        { name: "Streamlit & ReportLab", level: "Advanced", desc: "Interactive ML demos & automated PDF reports" },
        { name: "WAMP & Android Studio", level: "Proficient", desc: "Local PHP/MySQL stacks & mobile tooling" },
      ]
    }
  ];

  const filteredGroups = selectedCategory === 'All' 
    ? skillGroups 
    : skillGroups.filter(g => g.category === selectedCategory);

  return (
    <section id="skills" className="py-24 relative bg-black/40">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,240,255,0.06),rgba(0,0,0,0))]"></div>
      
      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12"
        >
          <div className="flex items-center gap-4">
            <Layers className="text-neon-cyan" size={32} />
            <div>
              <h2 className="text-4xl md:text-5xl font-bold">
                Tech <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-purple">Arsenal</span>
              </h2>
              <p className="text-gray-400 font-mono text-sm mt-1">
                Core technologies, frameworks & specialization domains
              </p>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-mono transition-all duration-300 flex items-center gap-2 border ${
                  selectedCategory === cat.id
                    ? 'bg-neon-cyan/20 text-neon-cyan border-neon-cyan/50 shadow-[0_0_15px_rgba(0,240,255,0.2)] font-bold'
                    : 'bg-white/5 text-gray-400 border-white/10 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat.icon}
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Skill Category Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredGroups.map((group, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card p-6 rounded-2xl border border-white/10 hover:border-neon-cyan/40 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 group-hover:scale-110 transition-transform">
                      {group.icon}
                    </div>
                    <h3 className="text-lg font-bold text-white font-mono tracking-wide">{group.title}</h3>
                  </div>
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest px-2 py-1 bg-white/5 rounded border border-white/5">
                    {group.skills.length} Stack
                  </span>
                </div>

                <div className="space-y-4">
                  {group.skills.map((skill, sIdx) => (
                    <div key={sIdx} className="p-3.5 rounded-xl bg-white/5 border border-white/5 hover:border-white/20 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white font-medium text-sm">{skill.name}</span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                          skill.level === 'Advanced' 
                            ? 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/30' 
                            : 'bg-neon-purple/10 text-neon-purple border-neon-purple/30'
                        }`}>
                          {skill.level}
                        </span>
                      </div>
                      <p className="text-gray-400 text-xs font-mono">{skill.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
