const mongoose = require('mongoose');
const {
  Complaint,
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  DEPARTMENTS,
} = require('../models/Complaint');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildComplaintFilter = (query, extraFilter = {}) => {
  const filter = { ...extraFilter };

  if (query.status && COMPLAINT_STATUSES.includes(query.status)) {
    filter.status = query.status;
  }
  if (query.category && COMPLAINT_CATEGORIES.includes(query.category)) {
    filter.category = query.category;
  }
  if (query.priority && COMPLAINT_PRIORITIES.includes(query.priority)) {
    filter.priority = query.priority;
  }
  if (query.department && query.department.trim() !== '') {
    const deptRegex = new RegExp(`^${escapeRegex(query.department.trim())}$`, 'i');
    filter.$or = [{ assignedDepartment: deptRegex }, { studentDepartment: deptRegex }];
  }
  if (query.search && query.search.trim() !== '') {
    const searchRegex = new RegExp(escapeRegex(query.search.trim()), 'i');
    const searchCondition = [
      { complaintId: searchRegex },
      { title: searchRegex },
      { description: searchRegex },
      { studentName: searchRegex },
      { studentId: searchRegex },
      { category: searchRegex },
      { assignedDepartment: searchRegex },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchCondition }];
      delete filter.$or;
    } else {
      filter.$or = searchCondition;
    }
  }

  return filter;
};

const summarizeCounts = (complaints) => {
  const counts = {
    total: complaints.length,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
  };

  for (const item of complaints) {
    if (item.status === 'Pending') counts.pending += 1;
    else if (item.status === 'In Progress') counts.inProgress += 1;
    else if (item.status === 'Resolved') counts.resolved += 1;
    else if (item.status === 'Rejected') counts.rejected += 1;
  }

  return counts;
};

// @desc    Get complaint form metadata (categories, priorities, statuses, departments)
// @route   GET /api/complaints/meta
// @access  Private (All authenticated roles)
const getComplaintMetadata = (req, res) => {
  return res.status(200).json({
    success: true,
    categories: COMPLAINT_CATEGORIES,
    priorities: COMPLAINT_PRIORITIES,
    statuses: COMPLAINT_STATUSES,
    departments: DEPARTMENTS,
  });
};

// @desc    Submit a new complaint
// @route   POST /api/complaints
// @access  Private (Student only)
const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Complaint title must be at least 5 characters.',
      });
    }

    if (!description || typeof description !== 'string' || description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Complaint description must be at least 10 characters.',
      });
    }

    if (!COMPLAINT_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid complaint category.',
      });
    }

    const selectedPriority = priority || 'Medium';
    if (!COMPLAINT_PRIORITIES.includes(selectedPriority)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid complaint priority.',
      });
    }

    const complaintId = await Complaint.generateComplaintId();
    const initialDepartment = req.user.department || 'General Administration';

    const complaint = await Complaint.create({
      complaintId,
      student: req.user._id,
      studentId: req.user.userId,
      studentName: req.user.name,
      studentDepartment: req.user.department,
      title: title.trim(),
      description: description.trim(),
      category,
      priority: selectedPriority,
      status: 'Pending',
      response: '',
      assignedDepartment: initialDepartment,
      statusHistory: [
        {
          status: 'Pending',
          response: 'Complaint submitted by student and awaiting review.',
          assignedDepartment: initialDepartment,
          updatedBy: req.user._id,
          updatedByName: req.user.name,
          updatedByUserId: req.user.userId,
          updatedByRole: req.user.role,
          updatedAt: new Date(),
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: `Complaint ${complaint.complaintId} submitted successfully.`,
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in student's own complaints
// @route   GET /api/complaints/my
// @access  Private (Student only)
const getMyComplaints = async (req, res, next) => {
  try {
    const allMyComplaints = await Complaint.find({ student: req.user._id }).sort({ createdAt: -1 });
    const stats = summarizeCounts(allMyComplaints);

    const filter = buildComplaintFilter(req.query, { student: req.user._id });
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      stats,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all student complaints with search & filters
// @route   GET /api/complaints
// @access  Private (HOD, Dean / Admin)
const getAllComplaints = async (req, res, next) => {
  try {
    const filter = buildComplaintFilter(req.query);
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get university-wide complaint statistics and HOD action log
// @route   GET /api/complaints/stats
// @access  Private (HOD, Dean / Admin)
const getComplaintStats = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({}).sort({ updatedAt: -1 });
    const overview = summarizeCounts(complaints);

    const byCategory = {};
    const byPriority = {};
    const byDepartment = {};
    const hodActions = [];

    for (const cat of COMPLAINT_CATEGORIES) byCategory[cat] = 0;
    for (const pri of COMPLAINT_PRIORITIES) byPriority[pri] = 0;

    for (const complaint of complaints) {
      byCategory[complaint.category] = (byCategory[complaint.category] || 0) + 1;
      byPriority[complaint.priority] = (byPriority[complaint.priority] || 0) + 1;
      const dept = complaint.assignedDepartment || 'Unassigned';
      byDepartment[dept] = (byDepartment[dept] || 0) + 1;

      if (Array.isArray(complaint.statusHistory)) {
        for (const entry of complaint.statusHistory) {
          if (entry.updatedByRole === 'HOD' || entry.updatedByRole === 'Dean / Admin') {
            hodActions.push({
              complaintObjectId: complaint._id,
              complaintId: complaint.complaintId,
              complaintTitle: complaint.title,
              studentName: complaint.studentName,
              studentId: complaint.studentId,
              status: entry.status,
              response: entry.response,
              assignedDepartment: entry.assignedDepartment,
              updatedByName: entry.updatedByName,
              updatedByUserId: entry.updatedByUserId,
              updatedByRole: entry.updatedByRole,
              updatedAt: entry.updatedAt,
            });
          }
        }
      }
    }

    hodActions.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    return res.status(200).json({
      success: true,
      overview,
      byCategory,
      byPriority,
      byDepartment,
      hodActions: hodActions.slice(0, 50),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single complaint details
// @route   GET /api/complaints/:id
// @access  Private (Student owns it, or HOD / Dean / Admin)
const getComplaintById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { complaintId: id.toUpperCase() };

    const complaint = await Complaint.findOne(query);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (
      req.user.role === 'Student' &&
      complaint.student.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own complaints.',
      });
    }

    return res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status, official response, and assigned department
// @route   PATCH /api/complaints/:id
// @access  Private (HOD only)
const updateComplaintByHOD = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, response, assignedDepartment } = req.body;

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { complaintId: id.toUpperCase() };

    const complaint = await Complaint.findOne(query);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    const nextStatus = status || complaint.status;
    if (!COMPLAINT_STATUSES.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Pending, In Progress, Resolved, or Rejected.',
      });
    }

    const trimmedResponse =
      typeof response === 'string' ? response.trim() : complaint.response;
    const nextDepartment =
      typeof assignedDepartment === 'string' && assignedDepartment.trim() !== ''
        ? assignedDepartment.trim()
        : complaint.assignedDepartment;

    if (
      (nextStatus === 'Resolved' || nextStatus === 'Rejected') &&
      (!trimmedResponse || trimmedResponse.length < 3)
    ) {
      return res.status(400).json({
        success: false,
        message: `Please provide an official response before marking a complaint as ${nextStatus}.`,
      });
    }

    complaint.status = nextStatus;
    complaint.response = trimmedResponse;
    complaint.assignedDepartment = nextDepartment;

    complaint.statusHistory.push({
      status: nextStatus,
      response: trimmedResponse || `Status updated to ${nextStatus}`,
      assignedDepartment: nextDepartment,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByUserId: req.user.userId,
      updatedByRole: req.user.role,
      updatedAt: new Date(),
    });

    await complaint.save();

    return res.status(200).json({
      success: true,
      message: `Complaint ${complaint.complaintId} updated successfully.`,
      complaint,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getComplaintMetadata,
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintStats,
  getComplaintById,
  updateComplaintByHOD,
};
