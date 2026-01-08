import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const Attendance = () => {
    const [students, setStudents] = useState([]);
    const [attendanceData, setAttendanceData] = useState({});
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchData();
    }, [selectedDate]);

    const fetchData = async () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        const config = { headers: { 'x-auth-token': token } };

        try {
            // 1. Fetch Students
            const studentsRes = await axios.get('/api/students', config);
            const studentList = studentsRes.data;

            // 2. Fetch Attendance for Date
            const attendanceRes = await axios.get(`/api/attendance/date/${selectedDate}`, config);
            const existingRecords = attendanceRes.data;

            // 3. Merge Data
            // Map studentID -> status
            const statusMap = {};
            existingRecords.forEach(record => {
                statusMap[record.student._id] = record.status;
            });

            const mergedData = {};
            studentList.forEach(student => {
                mergedData[student._id] = {
                    status: statusMap[student._id] || 'Present', // Default to Present
                    remarks: ''
                };
            });

            setStudents(studentList);
            setAttendanceData(mergedData);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = (studentId, status) => {
        setAttendanceData(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], status }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        const token = localStorage.getItem('token');
        const config = { headers: { 'x-auth-token': token } };

        const records = students.map(student => ({
            studentId: student._id,
            status: attendanceData[student._id].status,
            remarks: attendanceData[student._id].remarks
        }));

        try {
            await axios.post('/api/attendance', { date: selectedDate, records }, config);
            alert('Attendance Saved Successfully');
        } catch (err) {
            console.error(err);
            alert('Failed to save attendance');
        } finally {
            setSaving(false);
        }
    };

    const exportPDF = () => {
        const doc = new jsPDF();
        doc.text(`Attendance Report - ${selectedDate}`, 14, 20);
        
        const tableColumn = ["Student Name", "Grade", "Status"];
        const tableRows = [];

        students.forEach(student => {
            const status = attendanceData[student._id]?.status || 'Present';
            const studentData = [
                student.name,
                `${student.grade} ${student.section || ''}`,
                status
            ];
            tableRows.push(studentData);
        });

        doc.autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 25,
        });

        doc.save(`attendance_${selectedDate}.pdf`);
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Attendance Management</h1>
                    
                    <div className="flex items-center space-x-4 mt-4 md:mt-0">
                        <label className="font-medium text-gray-700">Date:</label>
                        <input 
                            type="date" 
                            value={selectedDate} 
                            onChange={(e) => setSelectedDate(e.target.value)} 
                            className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <button 
                            onClick={exportPDF}
                            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors shadow-md"
                        >
                            <ArrowDownTrayIcon className="w-5 h-5"/>
                            <span>Export</span>
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-10">Loading...</div>
                ) : (
                    <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {students.map(student => (
                                        <tr key={student._id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-medium text-gray-900">{student.name}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                                                {student.grade} {student.section}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <div className="flex justify-center space-x-2">
                                                    {['Present', 'Absent', 'Late', 'Excused'].map(status => (
                                                        <button
                                                            key={status}
                                                            onClick={() => handleStatusChange(student._id, status)}
                                                            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors border ${
                                                                attendanceData[student._id]?.status === status
                                                                    ? getStatusColor(status)
                                                                    : 'bg-white text-gray-500 border-gray-300 hover:bg-gray-50'
                                                            }`}
                                                        >
                                                            {status}
                                                        </button>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
                            <button 
                                onClick={handleSave} 
                                disabled={saving}
                                className={`px-6 py-2 rounded-lg text-white font-semibold shadow-md transition-all transform hover:scale-105 ${
                                    saving ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
                                }`}
                            >
                                {saving ? 'Saving...' : 'Save Attendance'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const getStatusColor = (status) => {
    switch (status) {
        case 'Present': return 'bg-green-100 text-green-800 border-green-200';
        case 'Absent': return 'bg-red-100 text-red-800 border-red-200';
        case 'Late': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
};

export default Attendance;
