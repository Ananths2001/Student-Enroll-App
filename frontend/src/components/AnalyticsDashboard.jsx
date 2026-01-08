import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';

const AnalyticsDashboard = ({ students }) => {

  // Process data for Class Distribution
  const gradeData = useMemo(() => {
    const counts = {};
    students.forEach(s => {
      const g = s.grade || 'Unknown';
      counts[g] = (counts[g] || 0) + 1;
    });
    return Object.keys(counts).map(key => ({ name: `Grade ${key}`, count: counts[key] }));
  }, [students]);

  // Process data for Section Distribution
  const sectionData = useMemo(() => {
    const counts = {};
    students.forEach(s => {
      const g = s.section || 'Unknown';
      counts[g] = (counts[g] || 0) + 1;
    });
    return Object.keys(counts).map(key => ({ name: `Section ${key}`, count: counts[key] }));
  }, [students]);

    // Process data for Gender Distribution
    const genderData = useMemo(() => {
        const counts = {};
        students.forEach(s => {
          const g = s.gender || 'Other';
          counts[g] = (counts[g] || 0) + 1;
        });
        return Object.keys(counts).map(key => ({ name: key, count: counts[key] }));
      }, [students]);

    // Process data for Enrollment Trends (Monthly)
    const enrollmentData = useMemo(() => {
        const counts = {};
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        
        students.forEach(s => {
            const date = new Date(s.enrollment_date);
            const month = months[date.getMonth()];
            counts[month] = (counts[month] || 0) + 1;
        });

        // Ensure chronological order if needed, or just map months
        return months.map(m => ({ name: m, count: counts[m] || 0 }));
    }, [students]);

  // Overall Stats
  const totalStudents = students.length;
  const totalGrades = gradeData.length;

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 animate-fade-in-up">
      {/* Stats Cards */}
      <div className="md:col-span-2 lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-white/20 transform transition hover:scale-105">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Total Students</h3>
          <p className="text-4xl font-bold text-gray-800 mt-2">{totalStudents}</p>
        </div>
        <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-white/20 transform transition hover:scale-105">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Active Classes</h3>
          <p className="text-4xl font-bold text-blue-600 mt-2">{totalGrades}</p>
        </div>
        <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-white/20 transform transition hover:scale-105">
          <h3 className="text-gray-500 text-sm font-medium uppercase">Enrollment Status</h3>
          <p className="text-4xl font-bold text-green-500 mt-2">Active</p>
        </div>
      </div>

      {/* Bar Chart - Grade Distribution */}
      <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-gray-100 col-span-1 lg:col-span-1">
        <h3 className="text-lg font-bold text-gray-700 mb-4">Students by Grade</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={gradeData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                cursor={{ fill: '#F3F4F6' }}
              />
              <Bar dataKey="count" fill="#4F46E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart - Section Distribution */}
      <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-gray-100 col-span-1 lg:col-span-1">
        <h3 className="text-lg font-bold text-gray-700 mb-4">Section Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={sectionData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="count"
              >
                {sectionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

        {/* Pie Chart - Gender Distribution */}
        <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-gray-100 col-span-1 lg:col-span-1">
        <h3 className="text-lg font-bold text-gray-700 mb-4">Gender Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={genderData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                fill="#82ca9d"
                dataKey="count"
              >
                {genderData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Line Chart - Enrollment Trends */}
      <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-xl border border-gray-100 md:col-span-2 lg:col-span-3">
        <h3 className="text-lg font-bold text-gray-700 mb-4">Combined Enrollment Trends (Monthly)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={enrollmentData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              />
              <Line type="monotone" dataKey="count" stroke="#8884d8" strokeWidth={3} dot={{r: 6}} activeDot={{r: 8}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
