import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import { addCompetence,getCompetences,updateCompetence,getCompetence,deleteCompetence } from '../controllers/CompetenceControllers.js'

const router = express.Router()

router.get('/',authMiddleware,getCompetences)
router.get('/:id',authMiddleware,getCompetence)
router.post('/add',authMiddleware,addCompetence)
router.put('/:id',authMiddleware,updateCompetence)
router.delete('/:id',authMiddleware,deleteCompetence)



export default router



