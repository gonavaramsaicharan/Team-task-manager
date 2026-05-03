import { Router } from 'express';
import { Task } from '../models/Task.js';
import { Project } from '../models/Project.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const { projectId } = req.query;
    let query = {};
    if (projectId) {
      const project = await Project.findById(projectId);
      if (!project || (req.user?.role !== 'admin' && !project.members.some(m => m.toString() === req.user?.id))) {
        res.status(403).json({ message: 'Access denied' }); return;
      }
      query.project = projectId;
    } else if (req.user?.role !== 'admin') {
      const userProjects = await Project.find({ members: req.user?.id });
      const projectIds = userProjects.map(p => p._id);
      query.project = { $in: projectIds };
    }
    const tasks = await Task.find(query).populate('assignee', 'name email').populate('project', 'name');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { title, description, project, assignee, status, priority, deadline } = req.body;
    const projectDoc = await Project.findById(project);
    if (!projectDoc) { res.status(404).json({ message: 'Project not found' }); return; }
    if (req.user?.role !== 'admin' && !projectDoc.members.some(m => m.toString() === req.user?.id)) {
      res.status(403).json({ message: 'Access denied' }); return;
    }
    const task = new Task({ title, description, project, assignee, status, priority, deadline });
    await task.save();
    const populated = await task.populate('assignee project', 'name email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id', authenticate, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) { res.status(404).json({ message: 'Task not found' }); return; }
    const projectDoc = await Project.findById(task.project);
    const isMember = projectDoc?.members.some(m => m.toString() === req.user?.id);
    if (req.user?.role !== 'admin' && !isMember) { res.status(403).json({ message: 'Access denied' }); return; }
    const { status, priority, assignee, title, description, deadline } = req.body;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (assignee !== undefined) task.assignee = assignee;
    if (title) task.title = title;
    if (description) task.description = description;
    if (deadline) task.deadline = deadline;
    await task.save();
    const populated = await task.populate('assignee project', 'name email');
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) { res.status(404).json({ message: 'Task not found' }); return; }
    const projectDoc = await Project.findById(task.project);
    const isMember = projectDoc?.members.some(m => m.toString() === req.user?.id);
    if (req.user?.role !== 'admin' && !isMember) { res.status(403).json({ message: 'Access denied' }); return; }
    await task.deleteOne();
    res.json({ message: 'Task removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
