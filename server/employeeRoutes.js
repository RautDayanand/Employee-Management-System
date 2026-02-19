const express = require('express');
const router = express.Router();
const employeeController = require('./employeeController');
const verifyToken = require('./authMiddleware');
const { body } = require('express-validator');

// Validation for employee data
const employeeValidation = [
    body('firstName').notEmpty().withMessage('First Name is required'),
    body('lastName').notEmpty().withMessage('Last Name is required'),
    body('email').isEmail().withMessage('Valid Email is required'),
    body('position').notEmpty().withMessage('Position is required'),
    body('department').notEmpty().withMessage('Department is required'),
    body('salary').isNumeric().withMessage('Salary must be a number'),
    body('dateOfJoining').isISO8601().withMessage('Valid Date of Joining is required')
];

// Determine if routes should be protected. Requirement says administrators perform CRUD.
// So yes, verifyToken middleware should likely be applied to all except possibly reading (if public)?
// Usually employee data is sensitive, so protect all.

router.get('/', verifyToken, employeeController.getAllEmployees);
router.post('/', verifyToken, employeeValidation, employeeController.createEmployee);
router.put('/:id', verifyToken, employeeValidation, employeeController.updateEmployee);
router.delete('/:id', verifyToken, employeeController.deleteEmployee);

module.exports = router;
