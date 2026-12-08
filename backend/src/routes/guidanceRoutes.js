import express from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js'
import { validateBody } from '../middleware/validate.js'
import { GuidanceQuestion } from '../models/GuidanceQuestion.js'

const router = express.Router()

const createQuestionSchema = z.object({
  question: z.string().trim().min(5, 'Please enter a clear question').max(400),
  category: z
    .enum(['Communication', 'Sundowning', 'Repetition', 'Daily Care', 'Mood & Anxiety'])
    .default('Daily Care'),
})

const answerQuestionSchema = z.object({
  answer: z.string().trim().min(3, 'Please provide a helpful answer').max(1000),
})

function serializeQA(q) {
  return {
    id: q._id.toString(),
    question: q.question,
    answer: q.answer || '',
    category: q.category,
    askedBy: q.askedBy,
    askedByRole: q.askedByRole,
    answeredBy: q.answeredBy || '',
    isAnswered: q.isAnswered,
    createdAt: q.createdAt ? new Date(q.createdAt).toISOString() : undefined,
  }
}

// GET /api/guidance/qa - retrieve Behaviour Teaching Q&A items
router.get('/qa', authenticate, async (_req, res, next) => {
  try {
    const items = await GuidanceQuestion.find({}).sort({ createdAt: -1 }).lean()
    res.json({ questions: items.map(serializeQA) })
  } catch (err) {
    next(err)
  }
})

// POST /api/guidance/qa - submit a new behaviour care question
router.post('/qa', authenticate, validateBody(createQuestionSchema), async (req, res, next) => {
  try {
    const { question, category } = req.validatedBody
    const created = await GuidanceQuestion.create({
      question,
      category,
      askedBy: req.user.name,
      askedByRole: req.user.role,
      isAnswered: false,
    })
    res.status(201).json({ question: serializeQA(created) })
  } catch (err) {
    next(err)
  }
})

// PATCH /api/guidance/qa/:id/answer - Caregiver or Doctor answers a Q&A item
router.patch(
  '/qa/:id/answer',
  authenticate,
  authorizeRoles('Caregiver', 'Doctor'),
  validateBody(answerQuestionSchema),
  async (req, res, next) => {
    try {
      const { id } = req.params
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid question ID format' })
      }
      const item = await GuidanceQuestion.findById(id)
      if (!item) {
        return res.status(404).json({ message: 'Question not found' })
      }
      item.answer = req.validatedBody.answer
      item.answeredBy = req.user.name
      item.isAnswered = true
      await item.save()
      res.json({ question: serializeQA(item) })
    } catch (err) {
      next(err)
    }
  },
)

export default router
