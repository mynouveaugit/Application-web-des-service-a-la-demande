import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import {getBestRating ,getPopularService, getTotalServicesInProgress,getTopAgent, getTopClient,getTotalServicesPlanned ,getTotalPriceMonth ,getTotalServices,getTotalUsers ,  verifyUser,addUser,getUsers,getUser,updateUser,deleteUser,upload,
    getOngoingServices, 
    getCompletedServices, 
    getMonthlyBudget, 
    getServiceRatings, 
    getAgentRanking } from '../controllers/userController.js'
const router = express.Router()


router.get('/monthly-budget', authMiddleware, getMonthlyBudget);
router.get('/service-ratings', authMiddleware, getServiceRatings);
router.get('/ongoing-services', authMiddleware, getOngoingServices);
router.get('/completed-services', authMiddleware, getCompletedServices);
router.get('/agent-ranking', authMiddleware, getAgentRanking);

router.get("/total-users", authMiddleware, getTotalUsers);
router.get("/total-services", authMiddleware, getTotalServices);
router.get("/total-price-month", authMiddleware, getTotalPriceMonth);
router.get("/total-services-planned", authMiddleware, getTotalServicesPlanned);
router.get("/top-client", authMiddleware, getTopClient);
router.get("/top-agent", authMiddleware, getTopAgent);
router.get("/total-services-in-progress", authMiddleware, getTotalServicesInProgress);
router.get("/popular-service", authMiddleware, getPopularService);
router.get("/best-rated-agent", authMiddleware,getBestRating);
  

router.get('/',authMiddleware,getUsers)
router.post("/verify", verifyUser);
router.post('/add',authMiddleware,upload.single('image'),addUser)
router.post('/inscription',upload.single('image'),addUser)

router.get('/:id',authMiddleware,getUser)
router.put('/:id',authMiddleware,upload.single('image'),updateUser)
router.delete('/:id',authMiddleware,deleteUser)


export default router
