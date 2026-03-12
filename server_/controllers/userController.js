import User from "../models/User.js"
import bcrypt from "bcrypt"
import Competence from "../models/Competence.js"
import { io } from "../index.js";
import ServicePost from "../models/ServicePost.js";
import Service from "../models/Service.js";
import multer from "multer"
import path from "path";
import mongoose from "mongoose";

const storage = multer.diskStorage({
  destination:(req,file,cb)=>{
     cb(null, "public/uploads")
  },
  filename: (req, file,cb)=>{
     cb(null,Date.now() + path.extname(file.originalname))
  }
})

const upload = multer({storage: storage})

const addUser = async (req, res) => {
  try {
    const { name, email, telephone, password, adresse, role, competences, profil } = req.body;

    // Vérification du numéro de téléphone
    if (!/^\d{8}$/.test(telephone)) {
      return res.status(400).json({
        success: false,
        error: "Le numéro de téléphone doit comporter exactement 8 chiffres.",
      });
    }

    // Vérification des utilisateurs existants
    const existingUser = await User.findOne({ $or: [{ email }, { telephone }] });
    if (existingUser) {
      const message =
        existingUser.email === email
          ? "Email déjà inscrit."
          : "Numéro de téléphone déjà inscrit.";
      return res.status(400).json({ success: false, error: message });
    }

    // Hachage du mot de passe
    const hashPassword = await bcrypt.hash(password, 10);

    // Gestion sécurisée des compétences
    let processedCompetences = [];
    if (Array.isArray(competences)) {
      processedCompetences = competences.map((competenceId) => ({ competenceId }));
    } else if (competences) {
      // Si une compétence unique est fournie
      processedCompetences = [{ competenceId: competences }];
    }

    // Création du nouvel utilisateur
    const newUser = new User({
      name,
      adresse,
      telephone,
      email,
      password: hashPassword,
      role,
      profil,
      competences: processedCompetences,
      profileImage: req.file ? req.file.filename : "",
    });

    // Sauvegarde de l'utilisateur
    await newUser.save();

    // Notifier via WebSocket
    io.emit("user_added", newUser);

    return res.status(200).json({ success: true, message: "User created", user: newUser });
  } catch (error) {
    console.error("Erreur lors de l'ajout de l'utilisateur :", error);
    return res.status(500).json({ success: false, error: "Server error in adding User" });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, telephone, password, role, competences, profil } = req.body;

    // Préparation de l'objet de mise à jour
    const userUpdates = {};

    // Remplacer les compétences existantes par les nouvelles
    if (competences) {
      if (Array.isArray(competences)) {
        // Si competences est un tableau
        userUpdates.competences = competences.map((id) => ({ competenceId: id }));
      } else {
        // Si competences est un seul élément
        userUpdates.competences = [{ competenceId: competences }];
      }
    }

    // Mise à jour des autres champs si présents
    if (name) userUpdates.name = name;
    if (email) userUpdates.email = email;
    if (telephone) userUpdates.telephone = telephone;
    if (password) userUpdates.password = await bcrypt.hash(password, 10);
    if (role) userUpdates.role = role;
    if (profil) userUpdates.profil = profil;
    if (req.file) {
      userUpdates.profileImage = req.file.filename; // Chemin de l'image téléchargée
    }

    // Mise à jour dans la base de données
    const updatedUser = await User.findByIdAndUpdate(id, userUpdates, { new: true });
    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({ success: true, message: "User updated successfully", user: updatedUser });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de l'utilisateur :", error);
    return res.status(500).json({ success: false, error: "Update User error" });
  }
};




const getUsers = async (req, res) => {
  try {
    const Users = await User.find().populate({
      path: 'competences.competenceId', // Spécifiez le chemin du champ à peupler
      select: 'competence reference -_id', // Sélectionnez les champs souhaités, excluez `_id` si nécessaire
    }); // Inclure les champs spécifiques
    return res.status(200).json({ success: true, Users });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'get Users server error',
    });
  }
};


const getUser = async (req, res) => {
  const { id } = req.params;
  try {
    // Utilisez `populate` pour inclure les compétences associées
    const user = await User.findById(id).populate({
      path: 'competences.competenceId', // Spécifiez le chemin du champ à peupler
      select: 'competence reference', // Sélectionnez les champs souhaités, excluez `_id` si nécessaire
    });

    if (!user) {
      return res.status(404).json({ success: false, error: "Utilisateur non trouvé" });
    }

    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: "Erreur serveur lors de la récupération de l'utilisateur",
    });
  }
};




const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify if the user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" });
    }

    // Delete the user
    await User.findByIdAndDelete(id);
    return res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Delete User error" });
  }
};


const verifyUser = async (req, res) => {
  try {
    const { id, password } = req.body;

    // Cherchez l'utilisateur par son ID
    const user = await User.findById(id);
    console.log("User ID:", user);


    if (!user) {
      return res.status(404).json({ success: false, error: "Utilisateur non trouvé" });
    }

    // Vérifiez le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ success: false, error: "Mot de passe incorrect" });
    }

    // Réponse de succès si tout va bien
    return res.status(200).json({ success: true, message: "Vérification réussie" });
  } catch (error) {
    console.error("Erreur lors de la vérification de l'utilisateur :", error);
    return res.status(500).json({ success: false, error: "Erreur serveur" });
  }
};


export const getTotalUsers = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        res.json({ totalUsers });
    } catch (err) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

export const getTotalServices = async (req, res) => {
    try {
        const totalServices = await Service.countDocuments();
        res.json({ totalServices });
    } catch (err) {
        res.status(500).json({ message: "Erreur serveur" });
    }
};

export const getTotalPriceMonth = async (req, res) => {
  const { month, year } = req.query;

  try {
      const totalPrice = await ServicePost.aggregate([
          {
              $match: {
                  createAt: {
                      $gte: new Date(`${year}-${month}-01`),
                      $lt: new Date(`${year}-${parseInt(month) + 1}-01`)
                  }
              }
          },
          {
              $lookup: {
                  from: "services",
                  localField: "serviceId",
                  foreignField: "_id",
                  as: "service"
              }
          },
          { $unwind: "$service" },
          {
              $group: { _id: null, totalPrice: { $sum: "$service.price" } }
          }
      ]);

      res.json({ totalPrice: totalPrice.length? totalPrice[0]?.totalPrice: 0 });
  } catch (err) {
      res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

export const getTotalServicesPlanned = async (req, res) => {
  try {
      const { month, year } = req.query;
      console.log("test select pour planned mois:", month, "année:", year);

      if (!month || !year) {
          return res.status(400).json({ message: "Mois et année requis." });
      }


      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);
      
      if (isNaN(startDate) || isNaN(endDate)) {
          return res.status(400).json({ message: "Dates invalides." });
      }

      const totalServices = await ServicePost.countDocuments({
          terminated: true,
          createAt: { $gte: startDate, $lt: endDate }
      });

      res.json({ totalServices: totalServices || 0 });
  } catch (err) {
      console.error("Erreur getTotalServicesPlanned:", err);
      res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

export const getTopClient = async (req, res) => {
  const { month, year } = req.query;
  try {
      const topClient = await ServicePost.aggregate([
          {
              $match: {
                  createAt: {
                      $gte: new Date(`${year}-${month}-01`),
                      $lt: new Date(`${year}-${parseInt(month) + 1}-01`)
                  }
              }
          },
          {
              $group: { _id: "$demandeur", count: { $sum: 1 } }
          },
          { $sort: { count: -1 } },
          { $limit: 1 },
          {
              $lookup: {
                  from: "users",
                  localField: "_id",
                  foreignField: "_id",
                  as: "client"
              }
          },
          { $unwind: { path: "$client", preserveNullAndEmptyArrays: true } },
          {
              $project: {
                  _id: 0,
                  name: "$client.name",
                  count: 1
              }
          }
      ]);

      res.json({ topClient: topClient.length ? topClient[0] : { name: "Aucune donnée", count: 0 } });
  } catch (err) {
      res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};



export const getPopularService = async (req, res) => {
    try {
        const { month, year } = req.query;

        // Convertir month et year en nombres
        const monthNumber = Number(month);
        const yearNumber = Number(year);

        if (!monthNumber || !yearNumber) {
            return res.status(400).json({ message: "Le mois et l'année doivent être valides" });
        }

        const startDate = new Date(yearNumber, monthNumber - 1, 1);
        const endDate = new Date(yearNumber, monthNumber, 1);
         console.log(startDate)
        const popularService = await ServicePost.aggregate([
            {
                $match: {
                    terminated: true,
                    createAt: { $gte: startDate, $lt: endDate } // Vérifier que c'est bien "createAt"
                }
            },
            {
                $group: {
                    _id: { $toObjectId: "$serviceId" },  // Convertir en ObjectId si nécessaire
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 1 },
            {
                $lookup: {
                    from: "services",
                    localField: "_id",
                    foreignField: "_id",
                    as: "service"
                }
            },
            { $unwind: { path: "$service", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 0,
                    serviceName: "$service.title",
                    count: 1
                }
            }
        ]);

        res.json({
            popularService: popularService.length ? popularService[0] : { serviceName: "Aucune donnée", count: 0 }
        });

    } catch (err) {
        res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
};



export const getTopAgent = async (req, res) => {
  const { month, year } = req.query;
  try {
      const topAgent = await ServicePost.aggregate([
          {
              $match: {
                  createAt: {
                      $gte: new Date(`${year}-${month}-01`),
                      $lt: new Date(`${year}-${parseInt(month) + 1}-01`)
                  }
              }
          },
          {
              $group: { _id: "$userId", count: { $sum: 1 } }
          },
          { $sort: { count: -1 } },
          { $limit: 1 },
          {
              $lookup: {
                  from: "users",  // Correspond au modèle "User"
                  localField: "_id",
                  foreignField: "_id",
                  as: "agent"
              }
          },
          { $unwind: { path: "$agent", preserveNullAndEmptyArrays: true } },
          {
              $project: {
                  _id: 0,
                  name: "$agent.name",  // Nom de l'agent
                  count: 1
              }
          }
      ]);

      console.log("test select pour top agent",topAgent[0])


      res.json({ topAgent: topAgent.length?topAgent[0]:{ name: "Aucune donnée", count: 0 } });
  } catch (err) {
      res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

export const getTotalServicesInProgress = async (req, res) => {
  try {
      const { month, year } = req.query;
      console.log("test select pour progress mois:", month, "année:", year);

      if (!month || !year) {
          return res.status(400).json({ message: "Mois et année requis." });
      }

      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 1);
      
      if (isNaN(startDate) || isNaN(endDate)) {
          return res.status(400).json({ message: "Dates invalides." });
      }

      const totalServices = await ServicePost.countDocuments({
          terminated: false,
          createAt: { $gte: startDate, $lt: endDate }
      });

      res.json({ totalServices: totalServices || 0 });
  } catch (err) {
      console.error("Erreur getTotalServicesInProgress:", err);
      res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};


export const getBestRating = async (req, res) => {
  try {
    const { month, year } = req.query;
    if (!month || !year) {
      return res.status(400).json({ message: "Le mois et l'année sont requis." });
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const bestAgent = await ServicePost.aggregate([
      {
        $match: {
          createAt: { $gte: startDate, $lte: endDate },
          note: { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: "$userId",
          avgNote: { $avg: "$note" },
          totalServices: { $sum: 1 },
        },
      },
      {
        $sort: { avgNote: -1, totalServices: -1 },
      },
      {
        $limit: 1,
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: "$user",
      },
      {
        $project: {
          _id: "$user._id",
          name: "$user.name",
          telephone: "$user.telephone",
          email: "$user.email",
          role: "$user.role",
          note: "$avgNote",
          totalServices: 1,
        },
      },
    ]);

      console.log("test select pour note",bestAgent[0])
    res.json({ bestNote: bestAgent?bestAgent[0]: { name: "Aucune donnée", count: 0 } });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};



//agent


export const getOngoingServices = async (req, res) => {
  try {
      const { month, year, userId } = req.query;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
          return res.status(400).json({ message: "User ID invalide" });
      }

      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      const userIdObject = new mongoose.Types.ObjectId(userId);

      const ongoingServices = await ServicePost.find({
          userId: userIdObject, // ✅ Correction ici
          terminated: false,
          createAt: { $gte: startDate, $lt: endDate },
      }).populate("serviceId", "title");

      console.log("Services en cours:", ongoingServices.length);

      res.json({ count: ongoingServices.length, ongoingServices });
  } catch (err) {
      res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};



export const getCompletedServices = async (req, res) => {
  try {
      const { month, year, userId } = req.query;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
          return res.status(400).json({ message: "User ID invalide" });
      }

      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      const userIdObject = new mongoose.Types.ObjectId(userId);

      const completedServices = await ServicePost.find({
          userId: userIdObject, // ✅ Correction ici
          terminated: true,
          createAt: { $gte: startDate, $lt: endDate },
      }).populate("serviceId", "title");

      console.log("Services terminé", completedServices.length);

      res.json({ count: completedServices.length, completedServices });
  } catch (err) {
      res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};


export const getMonthlyBudget = async (req, res) => {
    try {
        const { month, year, userId } = req.query;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          return res.status(400).json({ message: "User ID invalide" });
      }

      console.log("budget Total")

      const userIdObject = new mongoose.Types.ObjectId(userId);
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);
    

        const budget = await ServicePost.aggregate([
            {
                $match: {
                    userId: userIdObject,
                    terminated: true,
                    createAt: { $gte: startDate, $lt: endDate },
                },
            },
            {
                $lookup: {
                    from: "services",
                    localField: "serviceId",
                    foreignField: "_id",
                    as: "service",
                },
            },
            { $unwind: "$service" },
            {
                $group: {
                    _id: null,
                    totalBudget: { $sum: "$service.price" },
                },
            },
        ]);
       console.log("budget Total",budget[0])
        res.json({ totalBudget: budget.length? budget[0].totalBudget : 0 });
    } catch (err) {
        res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
};

export const getServiceRatings = async (req, res) => {
    try {
        const { month, year, userId } = req.query;

        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);


const userIdObject = new mongoose.Types.ObjectId(userId);

      

        const ratings = await ServicePost.aggregate([
            {
                $match: {
                    userId: userIdObject,
                    terminated: true,
                    createAt: { $gte: startDate, $lt: endDate },
                },
            },
            {
                $group: {
                    _id: null,
                    totalRating: { $sum: "$note" },
                },
            },
        ]);
        console.log("rating",ratings[0])

        res.json({ totalRating: ratings.length ? ratings[0].totalRating : 0 });
    } catch (err) {
        res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
};

export const getAgentRanking = async (req, res) => {
  try {
    const { month, year, userId } = req.query;
    console.log("Récupération du classement pour:", month, year, userId);

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "User ID invalide" });
    }

    const userIdObject = new mongoose.Types.ObjectId(userId);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1); // Début du mois suivant

    // Aggregation pour récupérer les services terminés et calculer la somme des notes
    const ranking = await ServicePost.aggregate([
      {
        $match: {
          terminated: true,
          createAt: { $gte: startDate, $lt: endDate },
          note: { $ne: null }, // Filtrer les services qui ont une note
        },
      },
      {
        $group: {
          _id: "$userId",
          totalNote: { $sum: "$note" }, // Somme des notes
          totalServices: { $sum: 1 }, // Nombre total de services réalisés
        },
      },
      { $sort: { totalNote: -1 } }, // Trier par somme des notes (descendant)
      {
        $lookup: {
          from: "users", // Vérifie que "users" correspond bien à la collection MongoDB
          localField: "_id",
          foreignField: "_id",
          as: "agent",
        },
      },
      { $unwind: "$agent" }, // Convertir l'array en objet unique
      {
        $project: {
          _id: 0,
          agentId: "$agent._id",
          agentName: "$agent.name",
          totalNote: 1,
          totalServices: 1,
        },
      },
    ]);

    // **Attribuer un rang à chaque agent**
    ranking.forEach((agent, index) => {
      agent.rank = index + 1; // Premier = rang 1, Deuxième = rang 2, etc.
    });

    console.log("ranking", ranking);

    // **Trouver le rang de l'agent demandé**
    const agentRank = ranking.find((agent) => agent.agentId.equals(userIdObject));
    console.log("rank", agentRank);

    res.json({
      ranking,
      agentRank: agentRank ? agentRank.rank : null, // Si l'agent est trouvé, on retourne son rang
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};



export {verifyUser,addUser,getUsers,getUser,updateUser,deleteUser,upload }





