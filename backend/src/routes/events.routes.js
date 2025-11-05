import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { Event, EVENT_STATUS } from '../models/Event.js';

const router = Router();

router.use(authRequired);

// GET /events (my events)
router.get('/', async (req, res, next) => {
  try {
    const events = await Event.find({ userId: req.user.id }).sort({ startTime: 1 });
    res.json(events);
  } catch (e) { next(e); }
});

// POST /events
router.post('/', async (req, res, next) => {
  try {
    const { title, startTime, endTime, status } = req.body;
    const event = await Event.create({
      title,
      startTime,
      endTime,
      status: status || EVENT_STATUS.BUSY,
      userId: req.user.id
    });
    res.status(201).json(event);
  } catch (e) { next(e); }
});

// PATCH /events/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const update = req.body || {};
    const event = await Event.findOne({ _id: id, userId: req.user.id });
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (update.status && !Object.values(EVENT_STATUS).includes(update.status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    Object.assign(event, update);
    await event.save();
    res.json(event);
  } catch (e) { next(e); }
});

// GET /swappable-slots
router.get('/swappable-slots', async (req, res, next) => {
  try {
    const slots = await Event.find({
      status: EVENT_STATUS.SWAPPABLE,
      userId: { $ne: req.user.id }
    }).sort({ startTime: 1 });
    res.json(slots);
  } catch (e) { next(e); }
});

export default router;


