import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import {getServices,addService,getService,upload,deleteService,updateService,getServicesByUserCompetences} from '../controllers/serviceController.js'

const router = express.Router()

router.get('/',authMiddleware,getServices)
router.get('/:id',authMiddleware,getService)
router.get('/emp/:id',getServicesByUserCompetences)
router.post('/add',authMiddleware,upload.single('image'),addService)
router.put('/:id',authMiddleware,upload.single('image'),updateService)
router.delete('/:id',authMiddleware,deleteService)

export default router










