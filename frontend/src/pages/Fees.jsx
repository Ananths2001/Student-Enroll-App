import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const Fees = () => {
    const [activeTab, setActiveTab] = useState('structures'); // 'structures' | 'collection'
    const [structures, setStructures] = useState([]);
    const [newStructure, setNewStructure] = useState({ name: '', amount: '', grade: 'All', dueDate: '' });
    
    // Collection State
    const [students, setStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [studentFees, setStudentFees] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchStructures();
        if (activeTab === 'collection') {
            fetchStudents();
        }
    }, [activeTab]);

    const fetchStructures = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/fees/structure', { headers: { 'x-auth-token': token } });
            setStructures(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/students', { headers: { 'x-auth-token': token } });
            setStudents(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const createStructure = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/fees/structure', newStructure, { headers: { 'x-auth-token': token } });
            setNewStructure({ name: '', amount: '', grade: 'All', dueDate: '' });
            fetchStructures();
            alert('Fee Structure Created');
        } catch (err) {
            console.error(err);
            alert('Error creating fee');
        }
    };

    const selectStudent = async (student) => {
        setSelectedStudent(student);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`/api/fees/student/${student._id}`, { headers: { 'x-auth-token': token } });
            setStudentFees(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handlePay = async (feeId, amount) => {
        const amountToPay = prompt(`Enter amount to pay for this fee (Max: ${amount})`, amount);
        if (!amountToPay) return;

        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/fees/pay', {
                studentId: selectedStudent._id,
                feeStructureId: feeId,
                amountPaid: Number(amountToPay),
                paymentMethod: 'Cash', // Default for now
                remarks: 'Manual Entry'
            }, { headers: { 'x-auth-token': token } });
            
            // Refresh
            selectStudent(selectedStudent);
            alert('Payment Recorded');
        } catch (err) {
            console.error(err);
            alert('Payment Failed');
        }
    };

    const exportPDF = () => {
        const doc = new jsPDF();
        
        if (activeTab === 'structures') {
            doc.text("Fee Structures", 14, 20);
            
            const tableColumn = ["Fee Name", "Amount", "Grade", "Due Date"];
            const tableRows = [];

            structures.forEach(fee => {
                const feeData = [
                    fee.name,
                    `$${fee.amount}`,
                    fee.grade,
                    new Date(fee.dueDate).toLocaleDateString()
                ];
                tableRows.push(feeData);
            });

            doc.autoTable({
                head: [tableColumn],
                body: tableRows,
                startY: 25,
            });
            doc.save("fee_structures.pdf");
        } else {
            if (!selectedStudent) {
                alert("Please select a student first");
                return;
            }

            doc.text(`Fee Status - ${selectedStudent.name}`, 14, 20);
            doc.setFontSize(10);
            doc.text(`Student ID: ${selectedStudent._id}`, 14, 26);
            doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 32);

            const tableColumn = ["Fee Name", "Total Amount", "Paid", "Balance", "Status", "Due Date"];
            const tableRows = [];

            studentFees.forEach(fee => {
                const feeData = [
                    fee.name,
                    `$${fee.amount}`,
                    `$${fee.paid}`,
                    `$${fee.balance}`,
                    fee.status,
                    new Date(fee.dueDate).toLocaleDateString()
                ];
                tableRows.push(feeData);
            });

            doc.autoTable({
                head: [tableColumn],
                body: tableRows,
                startY: 38,
            });
            doc.save(`fee_report_${selectedStudent.name}.pdf`);
        }
    };

    const filteredStudents = students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Fee Management</h1>
                    <div className="flex space-x-2 bg-white rounded-lg p-1 shadow">
                        <button 
                            onClick={() => setActiveTab('structures')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'structures' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                        >
                            Fee Setup
                        </button>
                        <button 
                            onClick={() => setActiveTab('collection')}
                            className={`px-4 py-2 rounded-md font-medium transition ${activeTab === 'collection' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                        >
                            Collection
                        </button>
                    </div>
                    <button 
                        onClick={exportPDF}
                        className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors shadow-md ml-4"
                    >
                        <ArrowDownTrayIcon className="w-5 h-5"/>
                        <span>Export</span>
                    </button>
                </div>

                {activeTab === 'structures' ? (
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="md:col-span-1 bg-white p-6 rounded-xl shadow-lg h-fit">
                            <h2 className="text-xl font-bold mb-4">Add New Fee</h2>
                            <form onSubmit={createStructure} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Fee Name</label>
                                    <input className="w-full border p-2 rounded mt-1" required value={newStructure.name} onChange={e => setNewStructure({...newStructure, name: e.target.value})} placeholder="e.g. Tuition Term 1" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Amount ($)</label>
                                    <input className="w-full border p-2 rounded mt-1" type="number" required value={newStructure.amount} onChange={e => setNewStructure({...newStructure, amount: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Applicable Grade</label>
                                    <input className="w-full border p-2 rounded mt-1" value={newStructure.grade} onChange={e => setNewStructure({...newStructure, grade: e.target.value})} placeholder="e.g. 10th or All" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Due Date</label>
                                    <input className="w-full border p-2 rounded mt-1" type="date" required value={newStructure.dueDate} onChange={e => setNewStructure({...newStructure, dueDate: e.target.value})} />
                                </div>
                                <button type="submit" className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700">Create Fee Structure</button>
                            </form>
                        </div>

                        <div className="md:col-span-2">
                            <h2 className="text-xl font-bold mb-4">Existing Structures</h2>
                            <div className="bg-white rounded-xl shadow overflow-hidden">
                                <table className="min-w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {structures.map(fee => (
                                            <tr key={fee._id}>
                                                <td className="px-6 py-4">{fee.name}</td>
                                                <td className="px-6 py-4 font-bold text-gray-900">${fee.amount}</td>
                                                <td className="px-6 py-4">{fee.grade}</td>
                                                <td className="px-6 py-4">{new Date(fee.dueDate).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Student Search */}
                        <div className="md:col-span-1 bg-white p-6 rounded-xl shadow-lg h-[80vh] overflow-y-auto">
                            <input 
                                className="w-full border p-2 rounded mb-4" 
                                placeholder="Search Student..." 
                                value={search} 
                                onChange={e => setSearch(e.target.value)}
                            />
                            <div className="space-y-2">
                                {filteredStudents.map(student => (
                                    <div 
                                        key={student._id} 
                                        onClick={() => selectStudent(student)}
                                        className={`p-3 rounded cursor-pointer transition ${selectedStudent?._id === student._id ? 'bg-blue-100 border-blue-500 border' : 'hover:bg-gray-50 border border-transparent'}`}
                                    >
                                        <p className="font-bold">{student.name}</p>
                                        <p className="text-xs text-gray-500">{student.grade} - {student.section}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Fee Details */}
                        <div className="md:col-span-2">
                            {selectedStudent ? (
                                <div className="bg-white p-6 rounded-xl shadow-lg">
                                    <div className="flex justify-between items-center mb-6 border-b pb-4">
                                        <div>
                                            <h2 className="text-2xl font-bold">{selectedStudent.name}</h2>
                                            <p className="text-gray-500">Student ID: {selectedStudent._id}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-gray-500">Total Outstanding</p>
                                            <p className="text-2xl font-bold text-red-600">
                                                ${studentFees.reduce((acc, curr) => acc + curr.balance, 0)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {studentFees.map(fee => (
                                            <div key={fee._id} className="border rounded-lg p-4 flex justify-between items-center hover:shadow-md transition">
                                                <div>
                                                    <h3 className="font-bold text-lg">{fee.name}</h3>
                                                    <p className="text-sm text-gray-500">Due: {new Date(fee.dueDate).toLocaleDateString()}</p>
                                                    <div className="mt-1">
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                                                            fee.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                                                            fee.status === 'Partial' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                                                        }`}>
                                                            {fee.status}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm">Paid: ${fee.paid} / ${fee.amount}</p>
                                                    <p className="font-bold text-red-600 mb-2">Balance: ${fee.balance}</p>
                                                    {fee.balance > 0 && (
                                                        <button 
                                                            onClick={() => handlePay(fee._id, fee.balance)}
                                                            className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700"
                                                        >
                                                            Record Payment
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white p-12 rounded-xl shadow-lg text-center text-gray-400">
                                    <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                                    <p className="text-lg">Select a student to manage fees</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Fees;
