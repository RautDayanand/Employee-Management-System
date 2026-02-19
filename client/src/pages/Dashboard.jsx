import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [employees, setEmployees] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', position: '', department: '', salary: '', dateOfJoining: ''
    });
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/employees');
            setEmployees(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            if (editingId) {
                await api.put(`/employees/${editingId}`, formData);
            } else {
                await api.post('/employees', formData);
            }
            setShowModal(false);
            setEditingId(null);
            setFormData({ firstName: '', lastName: '', email: '', position: '', department: '', salary: '', dateOfJoining: '' });
            fetchEmployees();
        } catch (err) {
            setError(err.response?.data?.message || 'Operation failed');
        }
    };

    const handleEdit = (emp) => {
        setFormData(emp);
        setEditingId(emp.id);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await api.delete(`/employees/${id}`);
                fetchEmployees();
            } catch (err) {
                alert('Failed to delete');
            }
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={{ padding: '2rem' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <h1>Employee Management</h1>
                <div className="flex items-center">
                    <span style={{ marginRight: '1rem' }}>Welcome, {user?.username}</span>
                    <button onClick={handleLogout} style={{ backgroundColor: '#6b7280', color: 'white' }}>Logout</button>
                </div>
            </div>

            <button className="btn-primary" onClick={() => {
                setEditingId(null);
                setFormData({ firstName: '', lastName: '', email: '', position: '', department: '', salary: '', dateOfJoining: '' });
                setShowModal(true);
            }}>
                + Add Employee
            </button>

            <div className="card mt-4 table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Position</th>
                            <th>Department</th>
                            <th>Salary</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.map(emp => (
                            <tr key={emp.id}>
                                <td>{emp.firstName} {emp.lastName}</td>
                                <td>{emp.email}</td>
                                <td>{emp.position}</td>
                                <td>{emp.department}</td>
                                <td>${emp.salary}</td>
                                <td>
                                    <div className="flex">
                                        <button className="btn-edit" onClick={() => handleEdit(emp)}>Edit</button>
                                        <button className="btn-delete" onClick={() => handleDelete(emp.id)}>Delete</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {employees.length === 0 && (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No employees found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h2>{editingId ? 'Edit Employee' : 'Add New Employee'}</h2>
                        {error && <div className="error-msg">{error}</div>}
                        <form onSubmit={handleSubmit}>
                            <div className="flex">
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>First Name</label>
                                    <input name="firstName" value={formData.firstName} onChange={handleChange} required />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Last Name</label>
                                    <input name="lastName" value={formData.lastName} onChange={handleChange} required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input name="email" type="email" value={formData.email} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Position</label>
                                <input name="position" value={formData.position} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Department</label>
                                <input name="department" value={formData.department} onChange={handleChange} required />
                            </div>
                            <div className="flex">
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Salary</label>
                                    <input name="salary" type="number" value={formData.salary} onChange={handleChange} required />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Join Date</label>
                                    <input name="dateOfJoining" type="date" value={formData.dateOfJoining} onChange={handleChange} required />
                                </div>
                            </div>
                            <div className="flex justify-between mt-4">
                                <button type="button" onClick={() => setShowModal(false)} style={{ backgroundColor: '#9ca3af', color: 'white' }}>Cancel</button>
                                <button type="submit" className="btn-primary">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
