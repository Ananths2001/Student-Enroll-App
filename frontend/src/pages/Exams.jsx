import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const Exams = () => {
    const [activeTab, setActiveTab] = useState('list'); // 'list' | 'entry' | 'results'
    const [exams, setExams] = useState([]);
    const [newExam, setNewExam] = useState({ name: '', grade: '', date: '', subjects: '' });
    
    // Marks Entry State
    const [selectedExam, setSelectedExam] = useState(null);
    const [students, setStudents] = useState([]);
    const [marksData, setMarksData] = useState({}); // { studentId: { Math: 90, Science: 80 } }

    useEffect(() => {
        fetchExams();
    }, []);

    const fetchExams = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/exams', { headers: { 'x-auth-token': token } });
            setExams(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const createExam = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const subjectsArray = newExam.subjects.split(',').map(s => s.trim());
            await axios.post('/api/exams', { ...newExam, subjects: subjectsArray }, { headers: { 'x-auth-token': token } });
            setNewExam({ name: '', grade: '', date: '', subjects: '' });
            fetchExams();
            alert('Exam Created');
        } catch (err) {
            console.error(err);
            alert('Error creating exam');
        }
    };

    const loadStudentsForExam = async (exam) => {
        setSelectedExam(exam);
        setActiveTab('entry');
        try {
            const token = localStorage.getItem('token');
            // 1. Get Students of that grade
            const studentsRes = await axios.get('/api/students', { headers: { 'x-auth-token': token } });
            const filtered = studentsRes.data.filter(s => s.grade === exam.grade);
            setStudents(filtered);

            // 2. Get existing results
            const resultsRes = await axios.get(`/api/exams/results/${exam._id}`, { headers: { 'x-auth-token': token } });
            
            const initialMarks = {};
            resultsRes.data.forEach(r => {
                initialMarks[r.student._id] = r.marks;
            });
            setMarksData(initialMarks);

        } catch (err) {
            console.error(err);
        }
    };

    const handleMarkChange = (studentId, subject, value) => {
        setMarksData(prev => ({
            ...prev,
            [studentId]: {
                ...prev[studentId],
                [subject]: value
            }
        }));
    };

    const saveMarks = async (studentId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/exams/results', {
                examId: selectedExam._id,
                studentId,
                marks: marksData[studentId]
            }, { headers: { 'x-auth-token': token } });
            alert('Marks Saved');
        } catch (err) {
            console.error(err);
            alert('Error saving marks');
        }
    };

    const exportReportCard = (student) => {
        const doc = new jsPDF();
        const marks = marksData[student._id] || {};
        
        doc.setFontSize(20);
        doc.text("REPORT CARD", 105, 20, null, null, "center");
        
        doc.setFontSize(12);
        doc.text(`Student Name: ${student.name}`, 14, 30);
        doc.text(`Exam: ${selectedExam.name}`, 14, 36);
        doc.text(`Grade: ${selectedExam.grade}`, 14, 42);

        const tableColumn = ["Subject", "Marks Obtained", "Total", "Grade"];
        const tableRows = [];

        let totalObtained = 0;
        selectedExam.subjects.forEach(sub => {
            const m = Number(marks[sub] || 0);
            totalObtained += m;
            let g = 'F';
            if (m >= 90) g = 'A+';
            else if (m >= 80) g = 'A';
            else if (m >= 70) g = 'B';
            else if (m >= 60) g = 'C';
            else if (m >= 50) g = 'D';

            tableRows.push([sub, m, 100, g]);
        });

        doc.autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 50,
        });

        doc.text(`Total: ${totalObtained} / ${selectedExam.subjects.length * 100}`, 14, doc.lastAutoTable.finalY + 10);
        doc.text(`Percentage: ${(totalObtained / selectedExam.subjects.length).toFixed(2)}%`, 14, doc.lastAutoTable.finalY + 16);

        doc.save(`report_card_${student.name}.pdf`);
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Results Management</h1>
                    <div className="flex space-x-2">
                        <button onClick={() => setActiveTab('list')} className={`px-4 py-2 rounded-md font-medium ${activeTab === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}>Exams List</button>
                    </div>
                </div>

                {activeTab === 'list' && (
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="md:col-span-1 bg-white p-6 rounded-xl shadow-lg h-fit">
                            <h2 className="text-xl font-bold mb-4">Create Exam</h2>
                            <form onSubmit={createExam} className="space-y-4">
                                <input className="w-full border p-2 rounded" placeholder="Exam Name" value={newExam.name} onChange={e => setNewExam({...newExam, name: e.target.value})} required />
                                <input className="w-full border p-2 rounded" placeholder="Grade (e.g. 10th)" value={newExam.grade} onChange={e => setNewExam({...newExam, grade: e.target.value})} required />
                                <input className="w-full border p-2 rounded" type="date" value={newExam.date} onChange={e => setNewExam({...newExam, date: e.target.value})} required />
                                <input className="w-full border p-2 rounded" placeholder="Subjects (comma separated)" value={newExam.subjects} onChange={e => setNewExam({...newExam, subjects: e.target.value})} required />
                                <button type="submit" className="w-full bg-green-600 text-white py-2 rounded">Create Exam</button>
                            </form>
                        </div>
                        <div className="md:col-span-2 space-y-4">
                            {exams.map(exam => (
                                <div key={exam._id} className="bg-white p-6 rounded-xl shadow flex justify-between items-center">
                                    <div>
                                        <h3 className="text-xl font-bold">{exam.name}</h3>
                                        <p className="text-gray-500">Grade: {exam.grade} | Date: {new Date(exam.date).toLocaleDateString()}</p>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {exam.subjects.map(s => <span key={s} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">{s}</span>)}
                                        </div>
                                    </div>
                                    <button onClick={() => loadStudentsForExam(exam)} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">Enter Marks</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'entry' && selectedExam && (
                    <div className="bg-white p-6 rounded-xl shadow-lg">
                        <div className="flex justify-between mb-4">
                            <h2 className="text-2xl font-bold">Marks Entry: {selectedExam.name}</h2>
                            <button onClick={() => setActiveTab('list')} className="text-gray-600">Back to List</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                                        {selectedExam.subjects.map(sub => (
                                            <th key={sub} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{sub}</th>
                                        ))}
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {students.map(student => (
                                        <tr key={student._id}>
                                            <td className="px-6 py-4 font-medium">{student.name}</td>
                                            {selectedExam.subjects.map(sub => (
                                                <td key={sub} className="px-6 py-4">
                                                    <input 
                                                        type="number" 
                                                        className="w-16 border rounded p-1"
                                                        value={marksData[student._id]?.[sub] || ''}
                                                        onChange={(e) => handleMarkChange(student._id, sub, e.target.value)}
                                                    />
                                                </td>
                                            ))}
                                            <td className="px-6 py-4 space-x-2">
                                                <button onClick={() => saveMarks(student._id)} className="text-green-600 hover:text-green-800 font-medium">Save</button>
                                                <button onClick={() => exportReportCard(student)} className="text-blue-600 hover:text-blue-800 font-medium flex items-center">
                                                    <ArrowDownTrayIcon className="w-4 h-4 mr-1"/> Report
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Exams;
