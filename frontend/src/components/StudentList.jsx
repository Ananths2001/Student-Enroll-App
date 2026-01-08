import { useState } from 'react';
import axios from 'axios';
import { PencilIcon, TrashIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline'; // v2 imports
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const StudentList = ({ students, onEdit, onRefresh, loading }) => {
    const [search, setSearch] = useState('');
    const [filterGrade, setFilterGrade] = useState('');

    const filteredStudents = students.filter(student => {
        const matchesName = student.name.toLowerCase().includes(search.toLowerCase());
        const matchesGrade = filterGrade ? student.grade === filterGrade : true;
        return matchesName && matchesGrade;
    });

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this student?')) return;
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`/api/students/${id}`, {
                headers: { 'x-auth-token': token }
            });
            onRefresh(); // Trigger refresh in parent
        } catch (err) {
            console.error(err);
            alert('Failed to delete student');
        }
    };

    const exportPDF = () => {
        const doc = new jsPDF();
        
        doc.setFontSize(18);
        doc.text("Student List", 14, 22);
        doc.setFontSize(10);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);

        const tableColumn = ["Name", "Email", "Grade", "Section", "Gender"];
        const tableRows = [];

        filteredStudents.forEach(student => {
            const studentData = [
                student.name,
                student.email,
                student.grade,
                student.section,
                student.gender || 'N/A'
            ];
            tableRows.push(studentData);
        });

        doc.autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 32,
        });

        doc.save("student_list.pdf");
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-10">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="mt-2">
            <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
                <div className="relative w-full md:w-1/3">
                    <input 
                        type="text" 
                        placeholder="Search by name..." 
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <svg className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                </div>
                <div className="relative w-full md:w-1/4">
                    <input 
                        type="text" 
                        placeholder="Filter by Grade" 
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                        value={filterGrade}
                        onChange={(e) => setFilterGrade(e.target.value)}
                    />
                </div>
                <div className="w-full md:w-auto">
                    <button 
                        onClick={exportPDF}
                        className="w-full md:w-auto flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors shadow-md"
                    >
                        <ArrowDownTrayIcon className="w-5 h-5"/>
                        <span>Export PDF</span>
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto rounded-lg shadow-sm">
                <table className="min-w-full leading-normal">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-200 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            <th className="px-5 py-3">Name</th>
                            <th className="px-5 py-3">Email</th>
                            <th className="px-5 py-3 text-center">Grade</th>
                            <th className="px-5 py-3 text-center">Section</th>
                            <th className="px-5 py-3 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white">
                        {filteredStudents.length > 0 ? filteredStudents.map(student => (
                            <tr key={student._id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                                <td className="px-5 py-4 text-sm">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 w-10 h-10 bg-indigo-100 text-indigo-500 rounded-full flex items-center justify-center font-bold text-lg">
                                            {student.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-gray-900 whitespace-no-wrap font-medium">
                                                {student.name}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-5 py-4 text-sm text-gray-600">
                                    {student.email}
                                </td>
                                <td className="px-5 py-4 text-sm text-center">
                                    <span className="relative inline-block px-3 py-1 font-semibold text-green-900 leading-tight">
                                        <span aria-hidden="true" className="absolute inset-0 bg-green-200 opacity-50 rounded-full"></span>
                                        <span className="relative">{student.grade}</span>
                                    </span>
                                </td>
                                <td className="px-5 py-4 text-sm text-center text-gray-600">
                                    {student.section}
                                </td>
                                <td className="px-5 py-4 text-sm text-center">
                                    <div className="flex item-center justify-center space-x-3">
                                        <button 
                                            onClick={() => onEdit(student)}
                                            className="text-indigo-600 hover:text-indigo-900 transform hover:scale-110 transition-transform"
                                            title="Edit"
                                        >
                                            <PencilIcon className="w-5 h-5" />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(student._id)}
                                            className="text-red-500 hover:text-red-700 transform hover:scale-110 transition-transform"
                                            title="Delete"
                                        >
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="5" className="text-center py-6 text-gray-500">
                                    No students found matching your criteria.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StudentList;
