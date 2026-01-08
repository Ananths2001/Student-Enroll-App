import { useState, useEffect } from 'react';
import axios from 'axios';

const StudentForm = ({ currentStudent, onSuccess, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        grade: '',
        section: '',
        parent_contact: ''
    });

    useEffect(() => {
        if (currentStudent) {
            setFormData(currentStudent);
        }
    }, [currentStudent]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const config = {
            headers: { 'x-auth-token': token }
        };

        try {
            if (currentStudent) {
                // Update
                await axios.put(`/api/students/${currentStudent._id}`, formData, config);
            } else {
                // Create
                await axios.post('/api/students', formData, config);
            }
            onSuccess();
        } catch (err) {
            console.error(err);
            alert('Error saving student');
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center">
            <div className="relative p-5 border w-96 shadow-lg rounded-md bg-white">
                <h3 className="text-lg font-bold mb-4">{currentStudent ? 'Edit Student' : 'Add Student'}</h3>
                <form onSubmit={handleSubmit} className="space-y-3">
                    <input className="w-full border p-2 rounded" placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                    <input className="w-full border p-2 rounded" placeholder="Email" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
                    <input className="w-full border p-2 rounded" placeholder="Phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} required />
                    <div className="flex space-x-2">
                        <input className="w-1/2 border p-2 rounded" placeholder="Grade" value={formData.grade} onChange={e => setFormData({...formData, grade: e.target.value})} required />
                        <input className="w-1/2 border p-2 rounded" placeholder="Section" value={formData.section} onChange={e => setFormData({...formData, section: e.target.value})} />
                    </div>
                    <div className="flex space-x-2">
                        <select className="w-1/2 border p-2 rounded" value={formData.gender || 'Other'} onChange={e => setFormData({...formData, gender: e.target.value})}>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                        <input type="date" className="w-1/2 border p-2 rounded" value={formData.dob ? formData.dob.split('T')[0] : ''} onChange={e => setFormData({...formData, dob: e.target.value})} />
                    </div>
                    <input className="w-full border p-2 rounded" placeholder="Parent Contact" value={formData.parent_contact} onChange={e => setFormData({...formData, parent_contact: e.target.value})} required />
                    
                    <div className="flex justify-end space-x-2 mt-4">
                        <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StudentForm;
