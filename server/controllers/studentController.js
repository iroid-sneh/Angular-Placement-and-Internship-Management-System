const Student = require('../models/Student');

// GET all students
const getAll = async (req, res) => {
  try {
    const students = await Student.find();
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET student by ID
const getById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST create student
const create = async (req, res) => {
  try {
    const { name, email, department, year, cgpa } = req.body;

    if (!name || !email || !department || year === undefined || cgpa === undefined) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ message: 'Name must be a non-empty string' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const parsedYear = Number(year);
    if (isNaN(parsedYear) || parsedYear < 1 || parsedYear > 4 || !Number.isInteger(parsedYear)) {
      return res.status(400).json({ message: 'Year must be an integer between 1 and 4' });
    }

    const parsedCgpa = Number(cgpa);
    if (isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
      return res.status(400).json({ message: 'CGPA must be a number between 0 and 10' });
    }

    const student = new Student({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      department: department.trim(),
      year: parsedYear,
      cgpa: parsedCgpa,
    });
    const savedStudent = await student.save();
    res.status(201).json(savedStudent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT update student
const update = async (req, res) => {
  try {
    const { name, email, department, year, cgpa } = req.body;

    if (!name || !email || !department || year === undefined || cgpa === undefined) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ message: 'Name must be a non-empty string' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const parsedYear = Number(year);
    if (isNaN(parsedYear) || parsedYear < 1 || parsedYear > 4 || !Number.isInteger(parsedYear)) {
      return res.status(400).json({ message: 'Year must be an integer between 1 and 4' });
    }

    const parsedCgpa = Number(cgpa);
    if (isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
      return res.status(400).json({ message: 'CGPA must be a number between 0 and 10' });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        department: department.trim(),
        year: parsedYear,
        cgpa: parsedCgpa,
      },
      {
        new: true,
        runValidators: true,
      }
    );
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.status(200).json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE student
const remove = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.status(200).json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAll, getById, create, update, remove };
