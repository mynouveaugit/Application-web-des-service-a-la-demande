import mongoose from 'mongoose';


const CompetenceSchema = new mongoose.Schema({
  competence: { type: String, required: true,unique:true},
  reference: { type: String, required: true ,unique:true},
  createAt:{type: Date, default:Date.now()},
  updateAt:{type:Date, default:Date.now},
});


const Competence = mongoose.model("Competence",CompetenceSchema);

export default Competence;
