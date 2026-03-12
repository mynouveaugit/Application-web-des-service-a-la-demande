import mongoose from "mongoose";
const { Schema } = mongoose; 
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  telephone: { type: String, required: true,unique: true},
  email: { type: String, required: true },
  password:{type:String, required:true},
  role:{type: String, enum:["admin","customer","employee"],default:"customer"},
  adresse:{ type: String },
  note: { type: Number},
  profil:{ type: String },
  profileImage:{ type: String },
  competences: [
    {
      competenceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Competence'}, 
    }
  ] ,
  createAt:{type:Date, default: Date.now},
  updateAt:{type:Date, default:Date.now},
});
const User = mongoose.model("User", userSchema)

export default User

