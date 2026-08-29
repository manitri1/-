const express = require('express');
const router = express.Router();

// GET /api/project/:id
router.get('/:id', (req, res) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// PATCH /api/project/:id/checklist/:taskId
router.patch('/:id/checklist/:taskId', (req, res) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// PATCH /api/project/:id/status
router.patch('/:id/status', (req, res) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// POST /api/project/:id/feedback
router.post('/:id/feedback', (req, res) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

module.exports = router;
