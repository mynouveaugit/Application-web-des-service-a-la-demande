import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'

import {
  updateAcceptStatus ,
  getAllServicePosts,
  getServicePostByServiceId,
  createServicePost,addRatingToServicePost,updateServicePostTerminated,deleteServicePost
} from '../controllers/servicePostController.js';

const router = express.Router();

// Récupérer tous les ServicePosts
router.get('/',authMiddleware,getAllServicePosts);

router.get('/:id',authMiddleware,getServicePostByServiceId);
router.put('/:id', updateServicePostTerminated);

// Créer un nouveau ServicePost
router.post('/', authMiddleware,createServicePost);

// Supprimer un ServicePost
router.delete('/:id',authMiddleware,deleteServicePost)

router.put('/:id/rate', addRatingToServicePost);

router.put('/accept/:id',updateAcceptStatus);

//
export default router;









