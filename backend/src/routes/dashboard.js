const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const prisma = new PrismaClient();

router.get('/', auth, async (req, res) => {
  try {
    const now = new Date();

    const tasks = await prisma.task.findMany({
      where: {
        project: {
          OR: [
            { ownerId: req.user.id },
            { members: { some: { userId: req.user.id } } }
          ]
        }
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } }
      }
    });

    // Auto-mark overdue
    const overdueIds = tasks
      .filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'DONE')
      .map(t => t.id);

    if (overdueIds.length > 0) {
      await prisma.task.updateMany({
        where: { id: { in: overdueIds } },
        data: { status: 'OVERDUE' }
      });
    }

    const projects = await prisma.project.count({
      where: {
        OR: [
          { ownerId: req.user.id },
          { members: { some: { userId: req.user.id } } }
        ]
      }
    });

    res.json({
      projects,
      total: tasks.length,
      todo: tasks.filter(t => t.status === 'TODO').length,
      inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
      done: tasks.filter(t => t.status === 'DONE').length,
      overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'DONE').length,
      myTasks: tasks.filter(t => t.assigneeId === req.user.id),
      recentTasks: tasks.slice(0, 5)
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
