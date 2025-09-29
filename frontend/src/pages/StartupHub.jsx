import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const SectionTitle = ({ title, subtitle }) => (
  <div className="text-center mb-8">
    <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
    {subtitle && <p className="mt-2 text-gray-600">{subtitle}</p>}
  </div>
);

const StartupHub = () => {
  const navigate = useNavigate();
  const [industryFilter, setIndustryFilter] = React.useState('All');
  const [needsFilter, setNeedsFilter] = React.useState('All');
  const [ideaTitle, setIdeaTitle] = React.useState('');
  const [ideaDesc, setIdeaDesc] = React.useState('');
  const [ideaHelp, setIdeaHelp] = React.useState([]);
  const [resourceFile, setResourceFile] = React.useState(null);

  const opportunitiesRef = React.useRef(null);
  const directoryRef = React.useRef(null);
  const ideaRef = React.useRef(null);
  const eventsRef = React.useRef(null);

  const scrollToRef = (ref) => {
    if (ref?.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  const industries = ['All', 'Tech', 'Health', 'Sustainability', 'Education', 'Fintech'];
  const needs = ['All', 'Funding', 'Marketing', 'Legal', 'Talent', 'Product'];

  const sampleStartups = [
    { name: 'GreenGrid', tagline: 'Sustainable energy for all', stage: 'Seed', industry: 'Sustainability', needs: ['Funding', 'Marketing'] },
    { name: 'MediLink', tagline: 'Remote care made simple', stage: 'Series A', industry: 'Health', needs: ['Talent'] },
    { name: 'CodeCraft', tagline: 'No-code tools for SMBs', stage: 'Pre-seed', industry: 'Tech', needs: ['Funding', 'Legal', 'Product'] },
  ];

  const filtered = sampleStartups.filter(s =>
    (industryFilter === 'All' || s.industry === industryFilter) &&
    (needsFilter === 'All' || s.needs.includes(needsFilter))
  );

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-600 to-primary-700 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold">Startup Hub</h1>
          <p className="mt-3 text-lg text-primary-100">Empowering innovation through alumni support.</p>
          <div className="mt-8">
            <button onClick={() => scrollToRef(opportunitiesRef)} className="btn bg-white text-primary-700 hover:bg-gray-100 px-6 py-3 inline-block">Explore Opportunities</button>
          </div>
        </div>
      </section>

      {/* Alumni-Startup Partnership Opportunities */}
      <section id="opportunities" ref={opportunitiesRef} className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle title="Alumni-Startup Partnership Opportunities" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[{
              title: 'Become a Mentor',
              desc: 'Guide founders with your experience and network.',
              cta: 'Start Mentoring'
            }, {
              title: 'Invest in Startups',
              desc: 'Support promising ventures as an angel or syndicate.',
              cta: 'Discover Deals'
            }, {
              title: 'Propose a Collaboration',
              desc: 'Partner with startups for pilots, R&D, or co-branding.',
              cta: 'Propose Now'
            }].map((card) => (
              <div key={card.title} className="card p-6 flex flex-col">
                <div className="h-12 w-12 rounded-lg bg-primary-100 text-primary-700 flex items-center justify-center text-xl font-bold">
                  {card.title.split(' ').map(w => w[0]).slice(0,2).join('')}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{card.title}</h3>
                <p className="mt-2 text-gray-600 flex-1">{card.desc}</p>
                <button
                  className="btn-primary mt-4 self-start"
                  onClick={() => {
                    if (card.title === 'Become a Mentor') {
                      navigate('/alumni');
                    } else if (card.title === 'Invest in Startups') {
                      navigate('/events');
                    } else if (card.title === 'Propose a Collaboration') {
                      scrollToRef(ideaRef);
                    }
                  }}
                >
                  {card.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Startup Directory */}
      <section ref={directoryRef} className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle title="Startup Directory" subtitle="Find startups by industry or needs" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="md:col-span-2">
              <label className="label">Browse by Industry</label>
              <select className="input" value={industryFilter} onChange={(e)=>setIndustryFilter(e.target.value)}>
                {industries.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="label">Browse by Needs</label>
              <select className="input" value={needsFilter} onChange={(e)=>setNeedsFilter(e.target.value)}>
                {needs.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filtered.map((s) => (
              <div key={s.name} className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900">{s.name}</h3>
                <p className="text-gray-600 mt-1">{s.tagline}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="badge-primary">{s.stage}</span>
                  <button className="btn-outline btn-sm" onClick={() => navigate('/alumni')}>Connect</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Alumni Success Stories */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle title="Alumni Success Stories" subtitle="How alumni are powering startups" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="card p-6">
                <div className="aspect-video bg-gray-100 rounded mb-4" />
                <p className="text-gray-800 font-medium">“Alumni mentorship helped us 10x our growth.”</p>
                <p className="text-gray-500 text-sm mt-1">— Founder, Startup {i}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Post a Startup Idea */}
      <section ref={ideaRef} className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle title="Post a Startup Idea" subtitle="Share your idea and request support" />
          <form className="card p-6 grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={(e) => {
            e.preventDefault();
            toast.success('Idea submitted! We will review it shortly.');
            setIdeaTitle('');
            setIdeaDesc('');
            setIdeaHelp([]);
          }}>
            <div className="md:col-span-2">
              <label className="label">Idea Title</label>
              <input className="input" placeholder="Enter a concise title" value={ideaTitle} onChange={(e)=>setIdeaTitle(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="label">Description</label>
              <textarea className="input min-h-[120px]" placeholder="Describe your idea, goals, and impact" value={ideaDesc} onChange={(e)=>setIdeaDesc(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="label">Help Needed</label>
              <select
                multiple
                className="input min-h-[120px]"
                value={ideaHelp}
                onChange={(e) => {
                  const values = Array.from(e.target.selectedOptions).map(o => o.value);
                  setIdeaHelp(values);
                }}
              >
                {['Funding','Marketing','Legal','Mentorship','Technology','Recruitment'].map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button type="submit" className="btn-primary">Submit Idea</button>
            </div>
          </form>
        </div>
      </section>

      {/* Events and Webinars */}
      <section ref={eventsRef} className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle title="Events & Webinars" subtitle="Join upcoming sessions" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[{ name: 'Pitch Night', date: 'Oct 12, 2025', type: 'Pitch' }, { name: 'Go-To-Market 101', date: 'Oct 20, 2025', type: 'Workshop' }, { name: 'Angel Basics', date: 'Nov 2, 2025', type: 'Workshop' }].map(e => (
              <div key={e.name} className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900">{e.name}</h3>
                <p className="text-gray-600 mt-1">{e.date}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="badge-primary">{e.type}</span>
                  <button className="btn-outline btn-sm" onClick={() => navigate('/events')}>Register</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resource Exchange */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle title="Resource Exchange" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Share Resources</h3>
              <div className="space-y-3">
                <input type="file" className="input" onChange={(e)=>setResourceFile(e.target.files?.[0] || null)} />
                <button className="btn-primary" onClick={() => {
                  if (resourceFile) {
                    toast.success('Resource uploaded successfully');
                    setResourceFile(null);
                  } else {
                    toast.error('Please select a file to upload');
                  }
                }}>Upload</button>
              </div>
            </div>
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Startup Job Board</h3>
              <div className="space-y-3">
                {[{ title: 'Frontend Engineer', company: 'CodeCraft' }, { title: 'Marketing Lead', company: 'GreenGrid' }].map(job => (
                  <div key={job.title} className="flex items-center justify-between bg-gray-50 rounded px-3 py-2">
                    <div>
                      <p className="text-gray-900 font-medium">{job.title}</p>
                      <p className="text-gray-600 text-sm">{job.company}</p>
                    </div>
                    <button className="btn-outline btn-sm" onClick={() => navigate('/internships')}>Apply</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h4 className="text-white font-semibold">Startup Hub</h4>
            <p className="text-sm mt-2">Building bridges between alumni and startups.</p>
          </div>
          <div>
            <h5 className="text-white font-semibold mb-2">Quick Links</h5>
            <ul className="space-y-1 text-sm">
              <li><Link to="/events" className="hover:text-white">Events</Link></li>
              <li><Link to="/alumni" className="hover:text-white">Alumni</Link></li>
              <li><Link to="/internships" className="hover:text-white">Internships</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="text-white font-semibold mb-2">Contact</h5>
            <ul className="space-y-1 text-sm">
              <li>Email: support@startuphub.example</li>
              <li>Phone: +1 (555) 123-4567</li>
            </ul>
          </div>
          <div>
            <h5 className="text-white font-semibold mb-2">Follow Us</h5>
            <div className="flex space-x-3">
              <a href="#" className="hover:text-white">Twitter</a>
              <a href="#" className="hover:text-white">LinkedIn</a>
              <a href="#" className="hover:text-white">YouTube</a>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 py-4 text-center text-sm text-gray-500">© {new Date().getFullYear()} Startup Hub. All rights reserved.</div>
      </footer>
    </div>
  );
};

export default StartupHub;


