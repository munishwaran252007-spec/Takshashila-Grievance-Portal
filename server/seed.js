const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const serverEnvPath = path.resolve(__dirname, '.env');
const rootEnvPath = path.resolve(__dirname, '..', '.env');
if (fs.existsSync(serverEnvPath)) {
  dotenv.config({ path: serverEnvPath });
} else if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else {
  dotenv.config();
}

const connectDB = require('./config/db');
const { User } = require('./models/User');
const { Complaint, Counter } = require('./models/Complaint');

const seedDatabase = async () => {
  await connectDB();

  const shouldReset = process.argv.includes('--reset');
  if (shouldReset) {
    await Promise.all([
      User.deleteMany({}),
      Complaint.deleteMany({}),
      Counter.deleteMany({}),
    ]);
    console.log('Cleared existing Users, Complaints, and Counters.');
  } else {
    const existingCount = await User.countDocuments();
    if (existingCount > 0) {
      console.log('Database already contains users. Run "node seed.js --reset" to re-seed.');
      process.exit(0);
    }
  }

  const demoUsers = [
    {
      name: 'Aarav Krishnan',
      userId: 'STU2026001',
      plainPassword: 'Student@123',
      role: 'Student',
      department: 'Computer Science & Engineering',
    },
    {
      name: 'Meera Nair',
      userId: 'STU2026002',
      plainPassword: 'Student@123',
      role: 'Student',
      department: 'Electronics & Communication',
    },
    {
      name: 'Dr. Rajeshwar Rao',
      userId: 'HOD2026001',
      plainPassword: 'Hod@123',
      role: 'HOD',
      department: 'Computer Science & Engineering',
    },
    {
      name: 'Prof. Kavitha Menon',
      userId: 'DEAN2026001',
      plainPassword: 'Dean@123',
      role: 'Dean / Admin',
      department: 'General Administration',
    },
  ];

  const createdUsers = {};
  for (const item of demoUsers) {
    const passwordHash = await User.hashPassword(item.plainPassword);
    const created = await User.create({
      name: item.name,
      userId: item.userId,
      passwordHash,
      role: item.role,
      department: item.department,
    });
    createdUsers[item.userId] = created;
  }

  const stu1 = createdUsers.STU2026001;
  const stu2 = createdUsers.STU2026002;
  const hod1 = createdUsers.HOD2026001;

  const sampleComplaints = [
    {
      student: stu1,
      title: 'Projector and audio system not working in CSE Lab 3',
      description:
        'The ceiling projector and speaker system in CSE Lab 3 (Block B) have been offline since Monday morning, affecting afternoon practical demonstrations.',
      category: 'Infrastructure & Labs',
      priority: 'High',
      status: 'In Progress',
      assignedDepartment: 'Maintenance & Infrastructure',
      response:
        'Maintenance team inspected the HDMI matrix switch and ordered a replacement power module. Expected repair within 48 hours.',
      hodUpdated: true,
    },
    {
      student: stu1,
      title: 'Delay in updating internal assessment marks on portal',
      description:
        'My Data Structures internal assessment marks for Unit Test 2 are still showing as absent despite submitting the medical certificate to the department office.',
      category: 'Examination',
      priority: 'Medium',
      status: 'Resolved',
      assignedDepartment: 'Examination Cell',
      response:
        'Verified attendance exemption record with the course faculty and updated Unit Test 2 marks in the examination portal.',
      hodUpdated: true,
    },
    {
      student: stu2,
      title: 'Wi-Fi connectivity drops frequently in Girls Hostel Block A',
      description:
        'Internet connectivity on the 3rd floor of Hostel Block A disconnects every evening after 7 PM, making online assignment submissions difficult.',
      category: 'Hostel & Mess',
      priority: 'Urgent',
      status: 'Pending',
      assignedDepartment: 'Hostel & Mess Administration',
      response: '',
      hodUpdated: false,
    },
  ];

  for (const item of sampleComplaints) {
    const complaintId = await Complaint.generateComplaintId();
    const history = [
      {
        status: 'Pending',
        response: 'Complaint submitted by student and awaiting review.',
        assignedDepartment: item.student.department,
        updatedBy: item.student._id,
        updatedByName: item.student.name,
        updatedByUserId: item.student.userId,
        updatedByRole: item.student.role,
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      },
    ];

    if (item.hodUpdated) {
      history.push({
        status: item.status,
        response: item.response,
        assignedDepartment: item.assignedDepartment,
        updatedBy: hod1._id,
        updatedByName: hod1.name,
        updatedByUserId: hod1.userId,
        updatedByRole: hod1.role,
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
      });
    }

    await Complaint.create({
      complaintId,
      student: item.student._id,
      studentId: item.student.userId,
      studentName: item.student.name,
      studentDepartment: item.student.department,
      title: item.title,
      description: item.description,
      category: item.category,
      priority: item.priority,
      status: item.status,
      assignedDepartment: item.assignedDepartment,
      response: item.response,
      statusHistory: history,
    });
  }

  console.log('\nSeed completed successfully! Demo login credentials:');
  console.log('--------------------------------------------------------');
  console.log('Student 1   | User ID: STU2026001  | Password: Student@123');
  console.log('Student 2   | User ID: STU2026002  | Password: Student@123');
  console.log('HOD         | User ID: HOD2026001  | Password: Hod@123');
  console.log('Dean/Admin  | User ID: DEAN2026001 | Password: Dean@123');
  console.log('--------------------------------------------------------\n');

  process.exit(0);
};

seedDatabase().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});
