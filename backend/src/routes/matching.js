const express = require('express');
const router = express.Router();

// POST /api/matching/apply
router.post('/apply', (req, res) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// GET /api/matching/incoming
router.get('/incoming', (req, res) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// GET /api/matching/outgoing
router.get('/outgoing', (req, res) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// PUT /api/matching/:id/respond
router.put('/:id/respond', (req, res) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

// GET /api/matching/:id
router.get('/:id', (req, res) => {
  res.status(501).json({ error: 'Not implemented yet' });
});

module.exports = router;
