const { openDb } = require('./database');
const { validationResult } = require('express-validator');

exports.getAllEmployees = async (req, res) => {
    try {
        const db = await openDb();
        const employees = await db.all('SELECT * FROM employees');
        res.json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching employees: ' + error.message });
    }
};

exports.createEmployee = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { firstName, lastName, email, position, department, salary, dateOfJoining } = req.body;

    try {
        const db = await openDb();
        // Check if email already exists
        const existing = await db.get('SELECT id FROM employees WHERE email = ?', [email]);
        if (existing) {
            return res.status(400).json({ message: 'Employee with this email already exists.' });
        }

        const result = await db.run(
            'INSERT INTO employees (firstName, lastName, email, position, department, salary, dateOfJoining) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [firstName, lastName, email, position, department, salary, dateOfJoining]
        );
        res.status(201).json({ id: result.lastID, ...req.body });
    } catch (error) {
        res.status(500).json({ message: 'Error creating employee: ' + error.message });
    }
};

exports.updateEmployee = async (req, res) => {
    const { id } = req.params;
    const { firstName, lastName, email, position, department, salary, dateOfJoining } = req.body;

    try {
        const db = await openDb();
        const employee = await db.get('SELECT * FROM employees WHERE id = ?', [id]);

        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        // Check if email change conflicts
        if (email !== employee.email) {
            const existing = await db.get('SELECT id FROM employees WHERE email = ?', [email]);
            if (existing) {
                return res.status(400).json({ message: 'Email already in use by another employee.' });
            }
        }

        await db.run(
            'UPDATE employees SET firstName = ?, lastName = ?, email = ?, position = ?, department = ?, salary = ?, dateOfJoining = ? WHERE id = ?',
            [firstName, lastName, email, position, department, salary, dateOfJoining, id]
        );
        res.json({ message: 'Employee updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating employee: ' + error.message });
    }
};

exports.deleteEmployee = async (req, res) => {
    const { id } = req.params;

    try {
        const db = await openDb();
        const result = await db.run('DELETE FROM employees WHERE id = ?', [id]);
        if (result.changes === 0) {
            return res.status(404).json({ message: 'Employee not found' });
        }
        res.json({ message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting employee: ' + error.message });
    }
};
