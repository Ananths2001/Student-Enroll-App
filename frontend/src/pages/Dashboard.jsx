import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import StudentList from '../components/StudentList';
import StudentForm from '../components/StudentForm';
import AnalyticsDashboard from '../components/AnalyticsDashboard';

const Dashboard = () => {
    const [showForm, setShowForm] = useState(false);
    const [currentStudent, setCurrentStudent] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch all students to power both the list and analytics
    useEffect(() => {
        const fetchStudents = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = {
                    headers: { 'x-auth-token': token }
                };
                const res = await axios.get('/api/students', config);
                setStudents(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching students:", err);
                setLoading(false);
            }
        };

        fetchStudents();
    }, [refreshKey]);

    const handleEdit = (student) => {
        setCurrentStudent(student);
        setShowForm(true);
    };

    const handleAdd = () => {
        setCurrentStudent(null);
        setShowForm(true);
    };

    const handleSuccess = () => {
        setShowForm(false);
        setRefreshKey(old => old + 1); // Trigger re-fetch
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 font-sans">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard</h1>
                        <p className="text-gray-500 mt-1">Overview of school enrollment and performance.</p>
                    </div>
                    <button 
                        onClick={handleAdd}
                        className="mt-4 md:mt-0 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-xl shadow-lg transform transition hover:-translate-y-1 hover:shadow-xl flex items-center"
                    >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                        Add Student
                    </button>
                </div>

                {/* Analytics Section */}
                <AnalyticsDashboard students={students} />
                
                {/* Student List Section */}
                <div className="bg-white/70 backdrop-blur-lg rounded-3xl shadow-xl overflow-hidden border border-white/50 p-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-4">Student Detailed Records</h2>
                    <StudentList 
                        students={students} 
                        loading={loading}
                        onEdit={handleEdit} 
                        onRefresh={() => setRefreshKey(k => k + 1)}
                    />
                </div>
                
                {/* Modal Form */}
                {showForm && (
                    <StudentForm 
                        currentStudent={currentStudent} 
                        onSuccess={handleSuccess} 
                        onCancel={() => setShowForm(false)} 
                    />
                )}
            </div>
        </div>
    );
};

export default Dashboard;
