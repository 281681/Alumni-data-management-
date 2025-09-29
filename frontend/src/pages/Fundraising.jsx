import React, { useMemo, useState } from 'react';

const sampleCampaigns = [
  { id: 'c1', name: 'Library Renovation 2025', goal: 100000, raised: 63000, startDate: '2025-01-15', endDate: '2025-12-31', status: 'Active' },
  { id: 'c2', name: 'Scholarship Fund', goal: 50000, raised: 52000, startDate: '2024-08-01', endDate: '2025-07-31', status: 'Active' },
  { id: 'c3', name: 'Sports Complex', goal: 150000, raised: 150000, startDate: '2023-09-01', endDate: '2024-06-30', status: 'Completed' },
];

const sampleDonations = [
  { id: 'd1', donor: 'Aarav Patel', amount: 5000, campaign: 'Library Renovation 2025', date: '2025-09-12', method: 'Card' },
  { id: 'd2', donor: 'Meera Singh', amount: 200, campaign: 'Scholarship Fund', date: '2025-09-10', method: 'UPI' },
  { id: 'd3', donor: 'Rahul Gupta', amount: 1200, campaign: 'Scholarship Fund', date: '2025-09-09', method: 'Bank Transfer' },
  { id: 'd4', donor: 'Anonymous', amount: 25000, campaign: 'Library Renovation 2025', date: '2025-09-02', method: 'Cheque' },
];

function StatCard({ label, value, sublabel, accent = 'bg-primary-50 text-primary-700 border-primary-200' }) {
  return (
    <div className={`rounded-lg border ${accent} p-4`}> 
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {sublabel && <p className="mt-1 text-xs text-gray-500">{sublabel}</p>}
    </div>
  );
}

function ProgressBar({ value }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
      <div className="h-full bg-primary-500" style={{ width: `${clamped}%` }} />
    </div>
  );
}

const Fundraising = () => {
  const [campaignQuery, setCampaignQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [donationQuery, setDonationQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');

  const totals = useMemo(() => {
    const totalGoal = sampleCampaigns.reduce((sum, c) => sum + c.goal, 0);
    const totalRaised = sampleCampaigns.reduce((sum, c) => sum + c.raised, 0);
    const participation = Math.round((sampleDonations.length / 1000) * 100); // placeholder denominator
    const avgGift = sampleDonations.length ? Math.round(totalRaised / sampleDonations.length) : 0;
    return { totalGoal, totalRaised, participation, avgGift };
  }, []);

  const filteredCampaigns = useMemo(() => {
    return sampleCampaigns.filter(c => {
      const matchesQuery = c.name.toLowerCase().includes(campaignQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' ? true : c.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [campaignQuery, statusFilter]);

  const filteredDonations = useMemo(() => {
    return sampleDonations.filter(d => {
      const matchesQuery = `${d.donor} ${d.campaign}`.toLowerCase().includes(donationQuery.toLowerCase());
      const matchesMethod = methodFilter === 'All' ? true : d.method === methodFilter;
      return matchesQuery && matchesMethod;
    });
  }, [donationQuery, methodFilter]);

  return (
    <div className="py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Fundraising</h1>
        <p className="mt-1 text-sm text-gray-600">Track donations, manage campaigns, and engage alumni donors.</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Raised" value={`₹${totals.totalRaised.toLocaleString()}`} sublabel={`of ₹${totals.totalGoal.toLocaleString()} goal`} />
        <StatCard label="Active Campaigns" value={sampleCampaigns.filter(c => c.status === 'Active').length} sublabel={`${sampleCampaigns.length} total`} accent="bg-emerald-50 text-emerald-700 border-emerald-200" />
        <StatCard label="Donor Participation" value={`${totals.participation}%`} sublabel="year-to-date" accent="bg-indigo-50 text-indigo-700 border-indigo-200" />
        <StatCard label="Average Gift" value={`₹${totals.avgGift.toLocaleString()}`} sublabel="last 90 days" accent="bg-amber-50 text-amber-800 border-amber-200" />
      </div>

      {/* Campaigns */}
      <div className="mt-8 rounded-lg border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Campaigns</h2>
            <p className="text-sm text-gray-600">Overview of fundraising initiatives.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <input
              type="text"
              value={campaignQuery}
              onChange={(e) => setCampaignQuery(e.target.value)}
              placeholder="Search campaigns..."
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option>All</option>
              <option>Active</option>
              <option>Completed</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Campaign</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Progress</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Raised</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Goal</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {filteredCampaigns.map((c) => {
                const pct = Math.round((c.raised / c.goal) * 100);
                return (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{c.name}</div>
                      <div className="text-xs text-gray-500">{c.startDate} → {c.endDate}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="mb-1 flex items-center justify-between text-xs text-gray-600">
                        <span>{pct}%</span>
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700">{c.status}</span>
                      </div>
                      <ProgressBar value={pct} />
                    </td>
                    <td className="px-4 py-3 text-right">₹{c.raised.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">₹{c.goal.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">
                      <button className="btn-secondary">View</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Donations */}
      <div className="mt-8 rounded-lg border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Recent Donations</h2>
            <p className="text-sm text-gray-600">Latest gifts from alumni and supporters.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <input
              type="text"
              value={donationQuery}
              onChange={(e) => setDonationQuery(e.target.value)}
              placeholder="Search donors or campaigns..."
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option>All</option>
              <option>Card</option>
              <option>UPI</option>
              <option>Bank Transfer</option>
              <option>Cheque</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Donor</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Campaign</th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Method</th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {filteredDonations.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{d.donor}</td>
                  <td className="px-4 py-3 text-gray-700">{d.campaign}</td>
                  <td className="px-4 py-3 text-right">₹{d.amount.toLocaleString()}</td>
                  <td className="px-4 py-3">{d.method}</td>
                  <td className="px-4 py-3 text-gray-600 text-sm">{d.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Fundraising;


