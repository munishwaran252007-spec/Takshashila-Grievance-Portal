const mongoose = require('mongoose');

const COMPLAINT_CATEGORIES = [
  'Academic',
  'Examination',
  'Hostel & Mess',
  'Infrastructure & Labs',
  'Library',
  'Transport',
  'Administration',
  'Accounts & Fee',
  'Harassment & Ragging',
  'Other',
];

const COMPLAINT_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const COMPLAINT_STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Management & Commerce',
  'Sciences & Humanities',
  'Examination Cell',
  'Hostel & Mess Administration',
  'Maintenance & Infrastructure',
  'Library Services',
  'Transport Office',
  'Accounts & Scholarship Cell',
  'Student Welfare & Discipline',
  'General Administration',
];

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model('Counter', counterSchema);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      required: true,
    },
    response: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Response cannot exceed 2000 characters'],
    },
    assignedDepartment: {
      type: String,
      trim: true,
      default: '',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedByName: {
      type: String,
      required: true,
    },
    updatedByUserId: {
      type: String,
      required: true,
    },
    updatedByRole: {
      type: String,
      enum: ['Student', 'HOD', 'Dean / Admin'],
      required: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    studentId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    studentDepartment: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: COMPLAINT_CATEGORIES,
        message: 'Invalid complaint category',
      },
    },
    priority: {
      type: String,
      required: [true, 'Priority is required'],
      enum: {
        values: COMPLAINT_PRIORITIES,
        message: 'Priority must be Low, Medium, High, or Urgent',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: COMPLAINT_STATUSES,
        message: 'Status must be Pending, In Progress, Resolved, or Rejected',
      },
      default: 'Pending',
      index: true,
    },
    response: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Official response cannot exceed 2000 characters'],
    },
    assignedDepartment: {
      type: String,
      trim: true,
      default: 'General Administration',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

complaintSchema.statics.generateComplaintId = async function () {
  const year = new Date().getFullYear();
  const counterKey = `complaint_${year}`;
  const counter = await Counter.findByIdAndUpdate(
    counterKey,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const paddedSeq = String(counter.seq).padStart(4, '0');
  return `TU-${year}-${paddedSeq}`;
};

const Complaint = mongoose.model('Complaint', complaintSchema);

module.exports = {
  Complaint,
  Counter,
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  DEPARTMENTS,
};
