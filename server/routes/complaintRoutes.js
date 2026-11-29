const express = require('express');
const {
  getComplaintMetadata,
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintStats,
  getComplaintById,
  updateComplaintByHOD,
} = require('../controllers/complaintController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/meta', getComplaintMetadata);
router.get('/my', authorizeRoles('Student'), getMyComplaints);
router.post('/', authorizeRoles('Student'), createComplaint);

router.get('/stats', authorizeRoles('HOD', 'Dean / Admin'), getComplaintStats);
router.get('/', authorizeRoles('HOD', 'Dean / Admin'), getAllComplaints);

router.get('/:id', getComplaintById);
router.patch('/:id', authorizeRoles('HOD'), updateComplaintByHOD);

module.exports = router;
