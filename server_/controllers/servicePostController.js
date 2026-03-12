import ServicePost from '../models/ServicePost.js';
import User from '../models/User.js';
import Service from '../models/Service.js';
import { io } from "../index.js";

// GET: Obtenir tous les ServicePosts avec détails
export const getAllServicePosts = async (req, res) => {
  try {
    const servicePosts = await ServicePost.find()
      .populate({
        path: 'userId',
        populate: {
          path: 'competences.competenceId',
          model: 'Competence', // Champs de la collection Competence
        },
      }).populate({
        path: 'demandeur',
      }).populate({
        path: 'serviceId',
        populate: {
          path: 'competenceId',
          model: 'Competence', // Champ de la compétence dans Service
        },
      });

    res.status(200).json({ success: true, servicePosts });
  } catch (error) {
    console.error('Erreur lors de la récupération des posts de service :', error);
    res.status(500).json({ success: false, error: 'Erreur lors de la récupération des ServicePosts.' });
  }
};


export const getServicePostByServiceId = async (req, res) => {
  const { id } = req.params; // `id` correspond à l'_id de `ServicePost`

  try {
    // Utiliser findById pour chercher par _id
  
    const servicePost = await ServicePost.findById(id)
      .populate({
        path: 'userId',
        populate: {
          path: 'competences.competenceId',
          model: 'Competence', // Charger les compétences des utilisateurs
        },
      })
      .populate({
        path: 'serviceId',
        populate: {
          path: 'competenceId',
          model: 'Competence', // Charger la compétence liée au service
        },
      });

    if (!servicePost) {
      return res.status(404).json({ success: false, message: 'ServicePost introuvable.' });
    }

    res.status(200).json({ success: true, servicePost });
  } catch (error) {
    console.error('Erreur lors de la récupération du ServicePost :', error);
    res.status(500).json({ success: false, error: 'Erreur lors de la récupération du ServicePost.' });
  }
};


// POST: Créer un ServicePost
export const createServicePost = async (req, res) => {
  const { comments, userId, serviceId,demandeur } = req.body;

  try {
    const newServicePost = new ServicePost({
      comments,
      userId,
      serviceId,
      demandeur
    });

    const savedServicePost = await newServicePost.save();
    res.status(201).json({ success: true, servicePost: savedServicePost });
  } catch (error) {
    console.error('Erreur lors de la création du ServicePost :', error);
    res.status(500).json({ success: false, error: 'Erreur lors de la création du ServicePost.' });
  }
};





// controllers/servicePostController.js

export const addRatingToServicePost = async (req, res) => {
  const { id } = req.params; // ID du servicePost à noter
  const { note } = req.body; // Note transmise dans le body de la requête

  try {
    // Vérifier que la note est entre 0 et 5
    if (note < 0 || note > 5) {
      return res.status(400).json({ success: false, message: 'La note doit être entre 0 et 5.' });
    }

    // Mettre à jour la note dans la base de données
    const updatedServicePost = await ServicePost.findByIdAndUpdate(
      id,
      { note },
      { new: true } // Retourner le document mis à jour
    );

    if (!updatedServicePost) {
      return res.status(404).json({ success: false, message: 'ServicePost non trouvé.' });
    }

    res.status(200).json({ success: true, message: 'Note ajoutée avec succès.', servicePost: updatedServicePost });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la note:', error);
    res.status(500).json({ success: false, error: 'Erreur interne du serveur.' });
  }
};
// PUT: Mettre à jour le champ 'terminated' d'un ServicePost
export const updateServicePostTerminated = async (req, res) => {
  const { id } = req.params; // ID du ServicePost passé en paramètre

  try {
    // Trouver le ServicePost par ID et mettre à jour le champ 'terminated' à true

  
    const updatedServicePost = await ServicePost.findByIdAndUpdate(
      id,
      { terminated: true },
      { new: true } // Retourner le document mis à jour
    );

    // Vérifier si le ServicePost existe
    if (!updatedServicePost) {
      return res.status(404).json({
        success: false,
        message: 'ServicePost introuvable.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Le champ "terminated" a été mis à jour avec succès.',
      servicePost: updatedServicePost,
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du ServicePost :', error);
    res.status(500).json({
      success: false,
      error: 'Erreur interne du serveur lors de la mise à jour du ServicePost.',
    });
  }
};
export const deleteServicePost = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Suppression du ServicePost avec ID :", id);

    const servicePost = await ServicePost.findByIdAndDelete(id);

    servicePost.updateAt = Date.now();

    
    if (!servicePost) {
      console.log("Aucun servicePost trouvé pour cet ID.");
      return res.status(404).json({ success: false, error: "ServicePost introuvable." });
    }

    console.log("ServicePost supprimé avec succès :", servicePost);
    io.emit("servicepost_deleted", { id });

    return res.status(200).json({
      success: true,
      message: "ServicePost supprimé avec succès.",
      servicePost,
    });
  } catch (error) {
    console.error("Erreur serveur :", error);
    return res.status(500).json({ success: false, error: "Erreur serveur lors de la suppression du ServicePost." });
  }
};


export const updateAcceptStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { accept } = req.body;

    const servicePost = await ServicePost.findById(id);
    if (!servicePost) {
      return res.status(404).json({ success: false, error: "Service non trouvé" });
    }

    if (accept === "OUI") {
      servicePost.accept = "oui";
      await servicePost.save();
      return res.json({ success: true, message: "Service accepté avec succès !" });
    } else {
      await ServicePost.findByIdAndDelete(id);
      return res.json({ success: true, message: "Service supprimé avec succès !" });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
};







