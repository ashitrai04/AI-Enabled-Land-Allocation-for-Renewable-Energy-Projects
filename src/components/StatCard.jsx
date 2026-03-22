import React from 'react';

export default function StatCard({ 
    title, 
    value, 
    subtitle, 
    icon, 
    trend, 
    trendUp,
    colorClass = "text-emerald-600 bg-emerald-50 border-emerald-100" 
}) {
    return (
        <div className={`bg-white rounded-xl p-5 shadow-sm border ${colorClass.split(' ')[2] || 'border-gray-100'} hover:shadow-md transition-shadow relative overflow-hidden group`}>
            {/* Background decoration */}
            <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 ${colorClass.split(' ')[1] || 'bg-gray-100'} group-hover:scale-110 transition-transform`}></div>
            
            <div className="flex justify-between items-start relative z-10">
                <div>
                    <h3 className="text-sm font-semibold text-gray-500 mb-1">{title}</h3>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">{value}</span>
                        {trend && (
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${trendUp ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {trendUp ? '↑' : '↓'} {trend}
                            </span>
                        )}
                    </div>
                    {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
                </div>
                
                <div className={`p-3 rounded-lg ${colorClass.split(' ')[1]} ${colorClass.split(' ')[0]}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
