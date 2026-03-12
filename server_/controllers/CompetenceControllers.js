import Competence from "../models/Competence.js";

const getCompetences = async(req,res)=>{
    try {

        const Competences = await Competence.find()
        console.log("competence",Competences)
        return res.status(200).json({success:true, Competences})
        
    } catch (error) {

        return res.status(500).json({
            succes:false, error:"get Competence server error"
        })
        
    }
}
const addCompetence = async (req, res) => {
    try {
        const { competence, reference } = req.body;

        // Validation des données
        if (!competence || !reference) {
            return res.status(400).json({ success: false, error: "Les champs 'competence' et 'reference' sont requis." });
        }

        // Vérifier si une compétence avec le même nom existe déjà
        const existingComp = await Competence.findOne({ competence });
        if (existingComp) {
            return res.status(400).json({ success: false, error: "Cette compétence existe déjà." });
        }

        // Créer une nouvelle compétence
        const newComp = new Competence({ competence, reference });
        await newComp.save();

        console.log("Compétence créée :", newComp);

        return res.status(200).json({ success: true, competence: newComp });
    } catch (error) {
        console.error("Erreur lors de l'ajout d'une compétence :", error);
        return res.status(500).json({ success: false, error: "Erreur serveur lors de l'ajout de la compétence." });
    }
};

const getCompetence = async(req,res)=>{
    try {

        const {id} = req.params;
        const competence = await Competence.findById({_id:id})
        
        return res.status(200).json({success:true, competence})
        
    } catch (error) {

        return res.status(500).json({
            succes:false, error:"get Competence server error"
        })
        
    }
        
    
}



const updateCompetence = async(req,res)=>{
    try {
        const {id} = req.params;
        const {name,ville} = req.body;
        const updateComp = await Competence.findByIdAndUpdate({_id: id},{name,ville})
        
        return res.status(200).json({success:true, updateComp})
        
    } catch (error) {

        return res.status(500).json({
            succes:false, error:"put Competence server error"
        })
        
    }
        
    
}

const deleteCompetence= async (req,res)=>{

    try {
        const {id} = req.params;
        const deleteDep = await Competence.findByIdAndDelete({_id: id})
        
        return res.status(200).json({success:true, deleteDep})
        
    } catch (error) {

        return res.status(500).json({
            succes:false, error:"delete Competence server error"
        })
        
    }

}


export {addCompetence,getCompetences,updateCompetence,getCompetence,deleteCompetence}



