import { Router } from 'express';
import { Project } from '../models/Project.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    let projects;
    if (req.user?.role === 'admin') {
      projects = await Project.find().populate('members', 'name email');
    } else {
      projects = await Project.find({ members: req.user?.id }).populate('members', 'name email');
    }
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, description, members } = req.body;
    const project = new Project({ name, description, members, createdBy: req.user?.id });
    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members', 'name email role')
      .populate('createdBy', 'name');
    if (!project) { res.status(404).json({ message: 'Project not found' }); return; }
    if (req.user?.role !== 'admin' && !project.members.some(m => m.id === req.user?.id || m._id?.toString() === req.user?.id)) {
      res.status(403).json({ message: 'Access denied' }); return;
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
