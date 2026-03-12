import mongoose from 'mongoose';
const { Schema } = mongoose; 
const ServicePostSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  demandeur: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  terminated:{type:Boolean, default:false},
  accept:{type: String, default:"wait"},
  note:{type:Number},
  createAt:{type:Date,  default:Date.now},
  updateAt:{type:Date, default:Date.now},

});


const ServicePost = mongoose.model("ServicePost", ServicePostSchema);

export default ServicePost;
