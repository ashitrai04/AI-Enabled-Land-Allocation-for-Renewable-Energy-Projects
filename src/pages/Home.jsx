import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, CartesianGrid } from 'recharts';
import { Wind, Sun, Activity, Zap, ShieldAlert, CheckCircle2 } from 'lucide-react';
import StatCard from '../components/StatCard';
import MapView from '../components/MapView';

// --- Mock Data ---
const districtData = [
    { name: 'Anantapur', wind: 1200, solar: 2400, hybrid: 500, allotments: 145, landArea: 18500, conflicts: 2, status: 'Active Development' },
    { name: 'Kurnool', wind: 1800, solar: 1900, hybrid: 800, allotments: 112, landArea: 15200, conflicts: 0, status: 'Active Development' },
    { name: 'Kadapa', wind: 600, solar: 2100, hybrid: 300, allotments: 89, landArea: 12400, conflicts: 1, status: 'Stable' },
    { name: 'Chittoor', wind: 200, solar: 1500, hybrid: 100, allotments: 64, landArea: 8900, conflicts: 0, status: 'Stable' },
    { name: 'Prakasam', wind: 900, solar: 1200, hybrid: 400, allotments: 72, landArea: 10100, conflicts: 3, status: 'Reviewing Overlaps' },
    { name: 'Nellore', wind: 1100, solar: 800, hybrid: 200, allotments: 55, landArea: 7800, conflicts: 0, status: 'Stable' }
];

const energyMixData = [
    { name: 'Solar', value: 9900, color: '#f59e0b' },
    { name: 'Wind', value: 5800, color: '#0ea5e9' },
    { name: 'Hybrid', value: 2300, color: '#10b981' }
];

const monthlyTrendData = [
    { month: 'Jan', capacity: 1200 }, { month: 'Feb', capacity: 1800 },
    { month: 'Mar', capacity: 2100 }, { month: 'Apr', capacity: 1900 },
    { month: 'May', capacity: 2600 }, { month: 'Jun', capacity: 3100 },
    { month: 'Jul', capacity: 2800 }, { month: 'Aug', capacity: 3500 },
    { month: 'Sep', capacity: 4100 }, { month: 'Oct', capacity: 3800 },
    { month: 'Nov', capacity: 4500 }, { month: 'Dec', capacity: 5200 }
];

const districtCoordinates = {
    'All Districts': { center: [79.7400, 15.9129], zoom: 5.5 },
    'Anantapur': { center: [77.5946, 14.6819], zoom: 7.5 },
    'Kurnool': { center: [77.9048, 15.8281], zoom: 7.5 },
    'Kadapa': { center: [78.8242, 14.4673], zoom: 7.5 },
    'Chittoor': { center: [79.1010, 13.2172], zoom: 7.5 },
    'Prakasam': { center: [79.8888, 15.5057], zoom: 7.5 },
    'Nellore': { center: [79.9865, 14.4426], zoom: 7.5 }
};

export default function Home() {
    const [selectedDistrict, setSelectedDistrict] = useState('All Districts');

    // Derived stats
    const totalCapacity = energyMixData.reduce((acc, curr) => acc + curr.value, 0);
    const mapCoords = districtCoordinates[selectedDistrict] || districtCoordinates['All Districts'];

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6">
            
            {/* Header & Filter */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Renewable Energy Dashboard</h1>
                    <p className="text-sm text-slate-500 mt-1">NREDCAP Land Allocation & Capacity Overview</p>
                </div>
                <div className="flex bg-white rounded-lg p-1.5 shadow-sm border border-slate-200">
                    {['All Districts', 'Anantapur', 'Kurnool', 'Kadapa', 'Prakasam'].map(dist => (
                        <button
                            key={dist}
                            onClick={() => setSelectedDistrict(dist)}
                            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                                selectedDistrict === dist 
                                    ? 'bg-emerald-600 text-white shadow-sm' 
                                    : 'text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            {dist}
                        </button>
                    ))}
                </div>
            </div>

            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard 
                    title="Total Allocated Capacity" 
                    value={`${(totalCapacity / 1000).toFixed(1)} GW`}
                    subtitle="Grid-tied & Captive"
                    icon={<Zap className="w-6 h-6" />}
                    trend="12%" trendUp={true}
                    colorClass="text-emerald-600 bg-emerald-50 border-emerald-100"
                />
                <StatCard 
                    title="Solar Projects" 
                    value="428"
                    subtitle="Total allotments"
                    icon={<Sun className="w-6 h-6" />}
                    trend="8%" trendUp={true}
                    colorClass="text-amber-600 bg-amber-50 border-amber-100"
                />
                <StatCard 
                    title="Wind Projects" 
                    value="156"
                    subtitle="Total allotments"
                    icon={<Wind className="w-6 h-6" />}
                    trend="4%" trendUp={true}
                    colorClass="text-sky-600 bg-sky-50 border-sky-100"
                />
                <StatCard 
                    title="Pending Reviews & Conflicts" 
                    value="24"
                    subtitle="Require manual assessment"
                    icon={<ShieldAlert className="w-6 h-6" />}
                    colorClass="text-rose-600 bg-rose-50 border-rose-100"
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Column: Charts */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Bar Chart: District Breakdown */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-sm font-bold text-slate-800">Allocated Capacity by District (MW)</h3>
                            <div className="flex gap-4 text-xs font-medium">
                                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-[#f59e0b]"></div> Solar</div>
                                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-[#0ea5e9]"></div> Wind</div>
                                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-[#10b981]"></div> Hybrid</div>
                            </div>
                        </div>
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={districtData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" tick={{fontSize: 11, fill: '#64748b'}} axisLine={false} tickLine={false} />
                                    <YAxis tick={{fontSize: 11, fill: '#64748b'}} axisLine={false} tickLine={false} />
                                    <RechartsTooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                    <Bar dataKey="solar" stackId="a" fill="#f59e0b" radius={[0,0,4,4]} />
                                    <Bar dataKey="wind" stackId="a" fill="#0ea5e9" />
                                    <Bar dataKey="hybrid" stackId="a" fill="#10b981" radius={[4,4,0,0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Bottom Row: Area & Pie */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                            <h3 className="text-sm font-bold text-slate-800 mb-4">Allotment Trend 2026</h3>
                            <div className="h-48 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={monthlyTrendData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorCapacity" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="month" tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                                        <YAxis tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                                        <RechartsTooltip />
                                        <Area type="monotone" dataKey="capacity" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorCapacity)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                            <h3 className="text-sm font-bold text-slate-800 mb-4">Statewide Energy Mix</h3>
                            <div className="h-48 w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={energyMixData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                                            {energyMixData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip formatter={(value) => `${value} MW`} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-emerald-600 border border-emerald-200 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider mb-1">
                                        TOTAL
                                    </span>
                                    <span className="text-xl font-bold text-slate-800">{(totalCapacity / 1000).toFixed(1)}</span>
                                    <span className="text-xs text-slate-500">GW</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Map & Table */}
                <div className="space-y-6 flex flex-col h-full">
                    {/* Mini Map */}
                    <div className="bg-white p-3 rounded-xl shadow-sm border border-slate-200 h-[300px]">
                        <div className="flex justify-between items-center mb-2 px-1">
                            <h3 className="text-sm font-bold text-slate-800">Spatial Overview</h3>
                            <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded font-medium">
                                {selectedDistrict}
                            </span>
                        </div>
                        <div className="h-[calc(100%-2rem)] w-full relative group">
                            <MapView center={mapCoords.center} zoom={mapCoords.zoom} interactive={false} />
                            <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px] rounded-xl pointer-events-none">
                                <span className="bg-white/90 text-slate-800 px-4 py-2 rounded-lg text-xs font-bold shadow-lg">View Full Map →</span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats Table */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 overflow-hidden flex flex-col">
                        <div className="p-4 border-b border-slate-100">
                            <h3 className="text-sm font-bold text-slate-800">District Quick Overview</h3>
                        </div>
                        <div className="overflow-x-auto flex-1 p-2">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr>
                                        <th className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">District</th>
                                        <th className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">Cap (MW)</th>
                                        <th className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">Conflicts</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {districtData.map((dist, i) => (
                                        <tr key={dist.name} className="hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => setSelectedDistrict(dist.name)}>
                                            <td className="px-3 py-2.5 border-b border-slate-50 flex items-center gap-2">
                                                <div className={`w-1.5 h-1.5 rounded-full ${selectedDistrict === dist.name ? 'bg-emerald-500' : 'bg-transparent group-hover:bg-slate-300'}`}></div>
                                                <span className={`text-xs font-medium ${selectedDistrict === dist.name ? 'text-emerald-700' : 'text-slate-600'}`}>{dist.name}</span>
                                            </td>
                                            <td className="px-3 py-2.5 border-b border-slate-50">
                                                <span className="text-xs font-bold text-slate-800">{dist.wind + dist.solar + dist.hybrid}</span>
                                            </td>
                                            <td className="px-3 py-2.5 border-b border-slate-50">
                                                {dist.conflicts > 0 ? (
                                                    <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                                        <Activity className="w-3 h-3" /> {dist.conflicts}
                                                    </span>
                                                ) : (
                                                    <span className="text-emerald-500"><CheckCircle2 className="w-3 h-3" /></span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
