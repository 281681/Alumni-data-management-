import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { 
  BuildingOffice2Icon,
  MapPinIcon,
  ClockIcon,
  EnvelopeIcon,
  LinkIcon,
  UserIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';

const Section = ({ title, children }) => (
  <div className="mb-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
    {children}
  </div>
);

const InternshipDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data, isLoading, isError } = useQuery(
    ['internship', id],
    () => axios.get(`/api/internships/${id}`),
    { select: (res) => res.data }
  );

  const [showEdit, setShowEdit] = React.useState(false);
  const [form, setForm] = React.useState({
    title: '', company: '', description: '', location: '', type: 'remote', durationWeeks: '', startDate: '', applicationDeadline: '',
    stipendAmount: '', stipendCurrency: 'USD', stipendUnpaid: false, stipendPeriod: 'monthly', eligibility: '', skills: '', perks: '', responsibilities: '',
    openings: '', department: '', workHours: '', selectionProcess: '', companyWebsite: '', logoUrl: '', applyUrl: '', contactName: '', contactEmail: '', contactPhone: ''
  });

  const canManage = !!(user && data?.internship?.postedBy && (user._id === data.internship.postedBy._id || user.id === data.internship.postedBy._id || user.role === 'admin'));

  React.useEffect(() => {
    if (showEdit && data?.internship) {
      const j = data.internship;
      setForm({
        title: j.title || '',
        company: j.company || '',
        description: j.description || '',
        location: j.location || 'Remote',
        type: j.type || 'remote',
        durationWeeks: j.durationWeeks || '',
        startDate: j.startDate ? j.startDate.slice(0,10) : '',
        applicationDeadline: j.applicationDeadline ? j.applicationDeadline.slice(0,10) : '',
        stipendAmount: j.stipend?.isUnpaid ? '' : (j.stipend?.amount || ''),
        stipendCurrency: j.stipend?.currency || 'USD',
        stipendUnpaid: !!j.stipend?.isUnpaid,
        stipendPeriod: j.stipend?.period || 'monthly',
        eligibility: j.eligibility || '',
        skills: (j.skills || []).join(', '),
        perks: (j.perks || []).join(', '),
        responsibilities: (j.responsibilities || []).join('\n'),
        openings: j.openings || '',
        department: j.department || '',
        workHours: j.workHours || '',
        selectionProcess: j.selectionProcess || '',
        companyWebsite: j.companyWebsite || '',
        logoUrl: j.logoUrl || '',
        applyUrl: j.applyUrl || '',
        contactName: j.contactName || '',
        contactEmail: j.contactEmail || '',
        contactPhone: j.contactPhone || ''
      });
    }
  }, [showEdit, data]);

  React.useEffect(() => {
    // Support deep link to open edit modal via ?edit=1
    const params = new URLSearchParams(window.location.search);
    const internship = data?.internship;
    const isOwner = !!(user && internship?.postedBy && (user._id === internship.postedBy._id || user.id === internship.postedBy._id));
    const isAdmin = user?.role === 'admin';
    const canManageNow = !!(isOwner || isAdmin);
    if (params.get('edit') === '1' && canManageNow) {
      setShowEdit(true);
      params.delete('edit');
      navigate({ pathname: `/internships/${id}`, search: params.toString() ? `?${params.toString()}` : '' }, { replace: true });
    }
  }, [data, user, id, navigate]);

  const updateMutation = useMutation(
    (payload) => axios.put(`/api/internships/${id}`, payload),
    {
      onSuccess: () => {
        setShowEdit(false);
        queryClient.invalidateQueries(['internship', id]);
        queryClient.invalidateQueries(['internships']);
      }
    }
  );

  const deleteMutation = useMutation(
    () => axios.delete(`/api/internships/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['internships']);
        navigate('/internships');
      }
    }
  );

  const handleEditSubmit = (e) => {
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
    updateMutation.mutate(payload);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-6">
          <div className="skeleton h-6 w-2/3 mb-4" />
          <div className="skeleton h-4 w-1/2 mb-2" />
          <div className="skeleton h-4 w-1/3 mb-6" />
          <div className="skeleton h-32 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !data?.internship) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-6 text-red-600">Failed to load internship.</div>
      </div>
    );
  }

  

  const job = data.internship;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-start justify-between">
        <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
        {canManage && (
          <div className="flex items-center space-x-2">
            <button className="btn-outline" onClick={() => setShowEdit(true)}>
              <PencilSquareIcon className="h-4 w-4 mr-1" /> Edit
            </button>
            <button className="btn-danger" onClick={() => deleteMutation.mutate()}>
              <TrashIcon className="h-4 w-4 mr-1" /> Delete
            </button>
          </div>
        )}
        <div className="mt-2 flex flex-wrap gap-4 text-gray-600">
          <div className="flex items-center">
            <BuildingOffice2Icon className="h-5 w-5 mr-2" />
            <span>{job.company}</span>
          </div>
          <div className="flex items-center">
            <MapPinIcon className="h-5 w-5 mr-2" />
            <span>{job.location || 'Remote'} • {job.type}</span>
          </div>
          {job.applicationDeadline && (
            <div className="flex items-center">
              <ClockIcon className="h-5 w-5 mr-2" />
              <span>Apply by {format(new Date(job.applicationDeadline), 'MMM dd, yyyy')}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card p-6">
            <Section title="Description">
              <p className="text-gray-700 whitespace-pre-line">{job.description}</p>
            </Section>

            {job.requirements?.length > 0 && (
              <Section title="Requirements">
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {job.requirements.map((req, i) => <li key={i}>{req}</li>)}
                </ul>
              </Section>
            )}

            {job.responsibilities?.length > 0 && (
              <Section title="Responsibilities">
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {job.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </Section>
            )}

            {job.skills?.length > 0 && (
              <Section title="Skills">
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((s, i) => (
                    <span key={i} className="badge-primary">{s}</span>
                  ))}
                </div>
              </Section>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6 space-y-4">
            {job.stipend?.amount > 0 && (
              <div>
                <p className="text-sm text-gray-500">Stipend</p>
                <p className="text-gray-900 font-semibold">
                  {job.stipend.currency} {job.stipend.amount} / {job.stipend.period}
                </p>
              </div>
            )}

            {job.applyUrl && (
              <a href={job.applyUrl} target="_blank" rel="noreferrer" className="btn-primary w-full flex items-center justify-center">
                <LinkIcon className="h-4 w-4 mr-2" />
                Apply Now
              </a>
            )}

            {job.contactEmail && (
              <a href={`mailto:${job.contactEmail}`} className="btn-outline w-full flex items-center justify-center">
                <EnvelopeIcon className="h-4 w-4 mr-2" />
                Email Contact
              </a>
            )}
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center mr-3">
                {job.postedBy?.profilePicture ? (
                  <img className="h-10 w-10 rounded-full object-cover" src={job.postedBy.profilePicture} alt={job.postedBy.firstName} />
                ) : (
                  <span className="text-primary-600 font-medium">{job.postedBy?.firstName?.charAt(0)}</span>
                )}
              </div>
              <div>
                <p className="text-sm text-gray-500">Posted by</p>
                <p className="text-gray-900 font-medium flex items-center">
                  <UserIcon className="h-4 w-4 mr-1" />
                  {job.postedBy?.firstName} {job.postedBy?.lastName}
                </p>
                <p className="text-xs text-gray-500">{format(new Date(job.createdAt), 'MMM dd, yyyy')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowEdit(false)} />
          <div className="relative bg-white w-full max-w-3xl mx-4 rounded-lg shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-xl font-semibold">Edit Internship</h2>
              <button className="p-2 hover:bg-gray-100 rounded" onClick={() => setShowEdit(false)}>
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label">Title</label>
                  <input className="input" value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} />
                </div>
                <div>
                  <label className="label">Company</label>
                  <input className="input" value={form.company} onChange={(e)=>setForm({...form, company:e.target.value})} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Description</label>
                  <textarea className="input min-h-[120px]" value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} />
                </div>
                <div>
                  <label className="label">Location</label>
                  <input className="input" value={form.location} onChange={(e)=>setForm({...form, location:e.target.value})} />
                </div>
                <div>
                  <label className="label">Type</label>
                  <select className="input" value={form.type} onChange={(e)=>setForm({...form, type:e.target.value})}>
                    <option value="onsite">In-office</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="label">Duration (weeks)</label>
                  <input type="number" className="input" value={form.durationWeeks} onChange={(e)=>setForm({...form, durationWeeks:e.target.value})} />
                </div>
                <div>
                  <label className="label">Start Date</label>
                  <input type="date" className="input" value={form.startDate} onChange={(e)=>setForm({...form, startDate:e.target.value})} />
                </div>
                <div>
                  <label className="label">Application Deadline</label>
                  <input type="date" className="input" value={form.applicationDeadline} onChange={(e)=>setForm({...form, applicationDeadline:e.target.value})} />
                </div>
                <div className="md:col-span-2">
                  <label className="label">Responsibilities (one per line)</label>
                  <textarea className="input min-h-[100px]" value={form.responsibilities} onChange={(e)=>setForm({...form, responsibilities:e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end space-x-3">
                <button type="button" className="btn-outline" onClick={() => setShowEdit(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={updateMutation.isLoading}>
                  {updateMutation.isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternshipDetail;


