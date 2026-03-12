import Service from "../models/Service.js"
import bcrypt from "bcrypt"
import Competence from "../models/Competence.js"
import multer from "multer"
import path from "path";
export const deleteServicePost = async (req, res) => {
  try {
    const { id } = req.params;

    const servicePost = await ServicePost.findByIdAndDelete(id);

    if (!servicePost) {
      return res.status(404).json({ success: false, error: "ServicePost introuvable." });
    }

    io.emit("servicepost_deleted", { id });

    return res.status(200).json({
      success: true,
      message: "ServicePost supprimé avec succès.",
      servicePost,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Erreur serveur lors de la suppression du ServicePost." });
  }
};
import User from "../models/User.js"; // Assurez-vous d'importer le modèle User

const storage = multer.diskStorage({
  destination:(req,file,cb)=>{
     cb(null, "public/uploads")
  },
  filename: (req, file,cb)=>{
     cb(null,Date.now() + path.extname(file.originalname))
  }
})

const upload = multer({storage: storage})





const addService = async (req, res) => {
  try {
    const { title,ref,price,description,competenceId} = req.body;

  

    const existingService = await Service.findOne({title:title});
    if (existingService) {
      const message ="Service deja  déjà inscrit.";
      return res.status(400).json({ success: false, error: message });
    }
    const newService = new Service({
      title,ref,price,description,competenceId,
      image: req.file ? req.file.filename : "",
    });
    

    await newService.save();
    io.emit("service_added", newService);

    return res.status(200).json({ success: true, message: "Service created", service: newService });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Server error in adding Service" });
  }
};

// Mettre à jour un service existant
const updateService = async (req, res) => {
  try {
    const { id } = req.params; // L'ID du service à mettre à jour
    const { title, ref, price, date, description, competenceId } = req.body;

    const service = await Service.findById(id);

    if (!service) {
      return res.status(404).json({ success: false, error: "Service introuvable." });
    }

    // Mise à jour des propriétés du service
    service.title = title || service.title;
    service.ref = ref || service.ref;
    service.price = price || service.price;
    service.date = date || service.date;
    service.description = description || service.description;
    service.competenceId = competenceId || service.competenceId;
     if(req.file ) service.image = req.file.filename ;

    await service.save();

    io.emit("service_updated", service);

    return res.status(200).json({ success: true, message: "Service mis à jour avec succès", service });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Erreur serveur lors de la mise à jour du service." });
  }
};

// Obtenir un service par son ID
const getService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id).populate({
      path: 'competenceId', // Relation pour `departure`
      select: 'competence reference', // Champs spécifiques à inclure
    })
  ;

    if (!service) {
      return res.status(404).json({ success: false, error: "Service introuvable." });
    }

    return res.status(200).json({ success: true, service });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Erreur serveur lors de la récupération du service." });
  }
};

// Obtenir tous les services
const getServices = async (req, res) => {
  try {
    const services = await Service.find().populate({
      path: 'competenceId', // Relation pour `departure`
      select: 'competence reference', // Champs spécifiques à inclure
    })
  ; // Récupérer tous les services

    return res.status(200).json({ success: true, services });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Erreur serveur lors de la récupération des services." });
  }
};


const deleteService = async (req, res) => {
  try {
    const { id } = req.params; // L'ID du service à supprimer

    // Supprimer le service directement en utilisant findByIdAndDelete
    const service = await Service.findByIdAndDelete(id);

    if (!service) {
      return res.status(404).json({ success: false, error: "Service introuvable." });
    }

    // Émettre un événement via Socket.IO si nécessaire
    io.emit("service_deleted", { id });

    return res.status(200).json({ success: true, message: "Service supprimé avec succès.", service });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Erreur serveur lors de la suppression du service." });
  }
};

const getServicesByUserCompetences = async (req, res) => {
  try {
    const { userId } = req.params; 
    if (!userId) {
      console.error("ID utilisateur manquant ou non authentifié.");
      return res.status(400).json({ success: false, error: "Utilisateur non authentifié ou ID manquant" });
    }

    // Trouver l'utilisateur et ses compétences
    const user = await User.findById(userId).populate({
      path: "competences.competenceId",
      select: "_id",
    });

    if (!user) {
      console.error(`Utilisateur avec ID ${userId} introuvable.`);
      return res.status(404).json({ success: false, error: "Utilisateur introuvable" });
    }

    const competenceIds = user.competences.map((c) => c.competenceId?._id);

    if (!competenceIds || competenceIds.length === 0) {
      console.warn(`Aucune compétence associée à l'utilisateur avec ID ${userId}.`);
      return res.status(404).json({
        success: false,
        error: "Aucune compétence associée à cet utilisateur",
      });
    }

    // Recherche des services
    const services = await Service.find({
      competenceId: { $in: competenceIds },
    }).populate({
      path: "competenceId",
      select: "competence reference",
    });

    if (!services || services.length === 0) {
      console.warn(`Aucun service trouvé pour les compétences : ${competenceIds}`);
      return res
        .status(404)
        .json({ success: false, error: "Aucun service trouvé pour les compétences de l'utilisateur" });
    }

    console.log(`Services récupérés pour l'utilisateur ${userId}: `, services);
    return res.status(200).json({ success: true, services });
  } catch (error) {
    console.error("Erreur lors de la récupération des services :", error);
    return res.status(500).json({ success: false, error: "Erreur serveur" });
  }
};


// Exporter les fonctions pour les utiliser dans les routes
export { addService, updateService, getService, getServices,deleteService,upload,getServicesByUserCompetences };






