import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  MagnifyingGlassIcon,
  BuildingOffice2Icon,
  MapPinIcon,
  ClockIcon,
  UserIcon,
  PlusIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const Internships = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: '',
    company: '',
    description: '',
    location: 'Remote',
    type: 'remote',
    durationWeeks: '',
    startDate: '',
    applicationDeadline: '',
    stipendAmount: '',
    stipendCurrency: 'USD',
    stipendUnpaid: false,
    stipendPeriod: 'monthly',
    eligibility: '',
    skills: '',
    perks: '',
    responsibilities: '',
    openings: '',
    department: '',
    workHours: '',
    selectionProcess: '',
    companyWebsite: '',
    logoUrl: '',
    applyUrl: '',
    contactName: '',
    contactEmail: '',
    contactPhone: ''
  });

  const { data, isLoading } = useQuery(
    ['internships', searchTerm],
    () => axios.get('/api/internships', { params: { search: searchTerm, status: 'open' } }),
    { select: (res) => res.data }
  );

  const createMutation = useMutation(
    (payload) => axios.post('/api/internships', payload),
    {
      onSuccess: () => {
        setShowCreate(false);
        setForm({
          title: '', company: '', description: '', location: 'Remote', type: 'remote', durationWeeks: '', startDate: '', applicationDeadline: '',
          stipendAmount: '', stipendCurrency: 'USD', stipendUnpaid: false, stipendPeriod: 'monthly', eligibility: '', skills: '', perks: '', responsibilities: '',
          openings: '', department: '', workHours: '', selectionProcess: '', companyWebsite: '', logoUrl: '', applyUrl: '', contactName: '', contactEmail: '', contactPhone: ''
        });
        // Refresh any internships queries (including filtered ones)
        try {
          queryClient.invalidateQueries({ predicate: (q) => Array.isArray(q.queryKey) && q.queryKey[0] === 'internships' });
        } catch (e) {
          // Fallback for environments without predicate support
          queryClient.invalidateQueries(['internships', searchTerm]);
        }
      }
    }
  );

  const deleteMutation = useMutation(
    (id) => axios.delete(`/api/internships/${id}`),
    {
      onSuccess: () => {
        try {
          queryClient.invalidateQueries({ predicate: (q) => Array.isArray(q.queryKey) && q.queryKey[0] === 'internships' });
        } catch (e) {
          queryClient.invalidateQueries(['internships', searchTerm]);
        }
      }
    }
  );

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      company: form.company,
      description: form.description,
      location: form.location,
      type: form.type,
      durationWeeks: form.durationWeeks ? Number(form.durationWeeks) : undefined,
      startDate: form.startDate ? new Date(form.startDate) : undefined,
      applicationDeadline: form.applicationDeadline ? new Date(form.applicationDeadline) : undefined,
      stipend: {
        amount: form.stipendUnpaid ? 0 : (form.stipendAmount ? Number(form.stipendAmount) : 0),
        currency: form.stipendCurrency || 'USD',
        isUnpaid: !!form.stipendUnpaid,
        period: form.stipendPeriod || 'monthly'
      },
      eligibility: form.eligibility || undefined,
      skills: form.skills ? form.skills.split(',').map(s => s.trim()).filter(Boolean) : [],
      perks: form.perks ? form.perks.split(',').map(s => s.trim()).filter(Boolean) : [],
      responsibilities: form.responsibilities ? form.responsibilities.split('\n').map(s => s.trim()).filter(Boolean) : [],
      openings: form.openings ? Number(form.openings) : undefined,
      department: form.department || undefined,
      workHours: form.workHours || undefined,
      selectionProcess: form.selectionProcess || undefined,
      companyWebsite: form.companyWebsite || undefined,
      logoUrl: form.logoUrl || undefined,
      applyUrl: form.applyUrl || undefined,
      contactName: form.contactName || undefined,
      contactEmail: form.contactEmail || undefined,
      contactPhone: form.contactPhone || undefined
    };

    createMutation.mutate(payload);
  };

  // Support deep link to open modal via ?create=1
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('create') === '1' && (user?.role === 'admin' || user?.role === 'alumni' || user?.role === 'student')) {
      setShowCreate(true);
      params.delete('create');
      navigate({ pathname: '/internships', search: params.toString() ? `?${params.toString()}` : '' }, { replace: true });
    }
  }, [location.search, user, navigate]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Internships</h1>
          <p className="mt-2 text-gray-600">Explore internship opportunities shared by our community</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'alumni' || user?.role === 'student') && (
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Internship
          </button>
        )}
      </div>

      <div className="card p-6 mb-8">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by title, company, skill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-6">
              <div className="skeleton h-4 w-3/4 mb-4" />
              <div className="skeleton h-3 w-full mb-2" />
              <div className="skeleton h-3 w-2/3 mb-4" />
              <div className="skeleton h-8 w-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.internships?.map((job) => (
            <div key={job._id} className="card p-6 hover:shadow-lg transition-shadow">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{job.title}</h3>
                <div className="flex items-center text-sm text-gray-600 mb-2">
                  <BuildingOffice2Icon className="h-4 w-4 mr-2" />
                  <span>{job.company}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <MapPinIcon className="h-4 w-4 mr-2" />
                  <span>{job.location || 'Remote'} • {job.type}</span>
                </div>
              </div>

              <p className="text-sm text-gray-600 line-clamp-3 mb-4">{job.description}</p>

              <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                <div className="flex items-center">
                  <UserIcon className="h-4 w-4 mr-1" />
                  <span>Posted by {job.postedBy?.firstName} {job.postedBy?.lastName}</span>
                </div>
                {job.applicationDeadline && (
                  <div className="flex items-center">
                    <ClockIcon className="h-4 w-4 mr-1" />
                    <span>Apply by {format(new Date(job.applicationDeadline), 'MMM dd, yyyy')}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Link to={`/internships/${job._id}`} className="btn-primary flex-1 text-center">View details</Link>
                {(user && (user.role === 'admin' || user._id === job.postedBy?._id || user.id === job.postedBy?._id)) && (
                  <>
                    <Link to={`/internships/${job._id}?edit=1`} className="btn-outline">Edit</Link>
                    <button className="btn-danger" onClick={() => deleteMutation.mutate(job._id)}>Delete</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white w-full max-w-3xl mx-4 rounded-lg shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-xl font-semibold">Post New Internship</h2>
              <button className="p-2 hover:bg-gray-100 rounded" onClick={() => setShowCreate(false)}>
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Internship Title</label>
                  <input className="input" required value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} />
                </div>
                <div>
                  <label className="label">Company / Organization</label>
                  <input className="input" required value={form.company} onChange={(e)=>setForm({...form, company:e.target.value})} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Internship Description</label>
                  <textarea className="input min-h-[120px]" required value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} />
                </div>
                <div>
                  <label className="label">Location (City or Remote)</label>
                  <input className="input" value={form.location} onChange={(e)=>setForm({...form, location:e.target.value})} />
                </div>
                <div>
                  <label className="label">Internship Type</label>
                  <select className="input" value={form.type} onChange={(e)=>setForm({...form, type:e.target.value})}>
                    <option value="onsite">In-office</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="label">Duration (weeks)</label>
                  <input type="number" min="1" className="input" value={form.durationWeeks} onChange={(e)=>setForm({...form, durationWeeks:e.target.value})} />
                </div>
                <div>
                  <label className="label">Start Date</label>
                  <input type="date" className="input" value={form.startDate} onChange={(e)=>setForm({...form, startDate:e.target.value})} />
                </div>
                <div>
                  <label className="label">Application Deadline</label>
                  <input type="date" className="input" value={form.applicationDeadline} onChange={(e)=>setForm({...form, applicationDeadline:e.target.value})} />
                </div>
                <div>
                  <label className="label">Stipend</label>
                  <div className="flex space-x-2">
                    <input type="number" min="0" className="input w-1/2" placeholder="Amount" value={form.stipendAmount} onChange={(e)=>setForm({...form, stipendAmount:e.target.value})} disabled={form.stipendUnpaid} />
                    <select className="input w-1/4" value={form.stipendCurrency} onChange={(e)=>setForm({...form, stipendCurrency:e.target.value})} disabled={form.stipendUnpaid}>
                      <option value="USD">USD</option>
                      <option value="INR">INR</option>
                      <option value="EUR">EUR</option>
                    </select>
                    <select className="input w-1/4" value={form.stipendPeriod} onChange={(e)=>setForm({...form, stipendPeriod:e.target.value})} disabled={form.stipendUnpaid}>
                      <option value="hourly">Hourly</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="total">Total</option>
                    </select>
                  </div>
                  <div className="mt-2">
                    <label className="inline-flex items-center space-x-2 text-sm text-gray-700">
                      <input type="checkbox" className="checkbox" checked={form.stipendUnpaid} onChange={(e)=>setForm({...form, stipendUnpaid:e.target.checked})} />
                      <span>Unpaid</span>
                    </label>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="label">Eligibility Criteria</label>
                  <input className="input" value={form.eligibility} onChange={(e)=>setForm({...form, eligibility:e.target.value})} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Required Skills (comma separated)</label>
                  <input className="input" value={form.skills} onChange={(e)=>setForm({...form, skills:e.target.value})} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Perks and Benefits (comma separated)</label>
                  <input className="input" value={form.perks} onChange={(e)=>setForm({...form, perks:e.target.value})} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Responsibilities (one per line)</label>
                  <textarea className="input min-h-[100px]" value={form.responsibilities} onChange={(e)=>setForm({...form, responsibilities:e.target.value})} />
                </div>
                <div>
                  <label className="label">Number of Openings</label>
                  <input type="number" min="1" className="input" value={form.openings} onChange={(e)=>setForm({...form, openings:e.target.value})} />
                </div>
                <div>
                  <label className="label">Department / Domain</label>
                  <input className="input" value={form.department} onChange={(e)=>setForm({...form, department:e.target.value})} />
                </div>
                <div>
                  <label className="label">Work Hours</label>
                  <input className="input" value={form.workHours} onChange={(e)=>setForm({...form, workHours:e.target.value})} />
                </div>
                <div>
                  <label className="label">Selection Process</label>
                  <input className="input" value={form.selectionProcess} onChange={(e)=>setForm({...form, selectionProcess:e.target.value})} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Application Link or Email</label>
                  <input className="input" value={form.applyUrl} onChange={(e)=>setForm({...form, applyUrl:e.target.value})} />
                </div>
                <div>
                  <label className="label">Contact Person Name</label>
                  <input className="input" value={form.contactName} onChange={(e)=>setForm({...form, contactName:e.target.value})} />
                </div>
                <div>
                  <label className="label">Contact Email</label>
                  <input type="email" className="input" value={form.contactEmail} onChange={(e)=>setForm({...form, contactEmail:e.target.value})} />
                </div>
                <div>
                  <label className="label">Contact Phone</label>
                  <input className="input" value={form.contactPhone} onChange={(e)=>setForm({...form, contactPhone:e.target.value})} />
                </div>
                <div>
                  <label className="label">Company Website</label>
                  <input className="input" value={form.companyWebsite} onChange={(e)=>setForm({...form, companyWebsite:e.target.value})} />
                </div>
                <div>
                  <label className="label">Company Logo URL</label>
                  <input className="input" value={form.logoUrl} onChange={(e)=>setForm({...form, logoUrl:e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end space-x-3">
                <button type="button" className="btn-outline" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={createMutation.isLoading}>
                  {createMutation.isLoading ? 'Posting...' : 'Post Internship'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Internships;


