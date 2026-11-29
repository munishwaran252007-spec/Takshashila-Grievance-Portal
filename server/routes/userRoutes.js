const express = require('express');
const { getAllUsers, createUser } = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('Dean / Admin'));

router.get('/', getAllUsers);
router.post('/', createUser);

module.exports = router;
