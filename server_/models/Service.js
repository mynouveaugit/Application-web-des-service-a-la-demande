import mongoose from 'mongoose';
const { Schema } = mongoose; 
const ServiceSchema = new mongoose.Schema({
  title: { type: String,required: true,unique:true},
  ref: { type: String,required: true},
  price: { type: Number, required: true }, 
  description: { type: String,required: true},
  competenceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Competence'}, 
  image:{ type: String },
  createAt:{type:Date, default: Date.now},
  updateAt:{type:Date, default:Date.now},
});

const Service = mongoose.model("Service", ServiceSchema);

export default Service;

