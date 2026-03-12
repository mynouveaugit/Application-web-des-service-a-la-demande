import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';
import {useNavigate} from "react-router-dom"
const AddService = () => {
    const [competences, setCompetences] = useState([]);
    const [formData, setFormData] = useState({
      title: "",
      ref: "",
      price:"",
      description:"", 
      competenceId:"", 
      image:""

    });
  
    useEffect(() => {
      const fetchCompetences = async () => {
        try {
          const response = await axios.get('http://localhost:3000/api/competence', {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          });
  
          if (response.data.success) {
            setCompetences(response.data.Competences);
            console.log(competences)
          }
        } catch (error) {
          if (error.response && !error.response.data.success) {
            alert(error.response.data.error);
          }
        }
      };
  
      fetchCompetences();
    }, []);
  
    const navigate = useNavigate();
  
    const handlChange = (e) => {
      const { name, value,files } = e.target;

      if(name==='image'){
        setFormData((prevData)=>({...prevData,[name]:files[0]}))
    }else {
        setFormData((prevData)=>({...prevData,[name]:value}))
    }

    };
  
   
  
    const handleSubmit = async (e) => {
      e.preventDefault();
      console.log(formData)
      const form = new FormData();
      form.append("title", formData.title);
      form.append("ref", formData.ref);
      form.append("price", formData.price);
      form.append("description", formData.description);
      form.append("competenceId", formData.competenceId);;
      form.append("image", formData.image); // Ajout du fichier image
      try {
        const response = await axios.post('http://localhost:3000/api/service/add', form, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            "Content-Type": "multipart/form-data", // Spécifiez le type de contenu
          },
        });
    
        if (response.data.success) {
          navigate('/admin-dashboard/service');
        }
      } catch (error) {
        if (error.response && !error.response.data.success) {
          alert(error.response.data.error);
        }
      }
    };
    
    const handleBack = () => {
      window.history.back();
    };
  
    return (
      <div className="bg-sky-100 w-full min-h-screen pt-2 pb-20 p-6 rounded-md font-outfit">
        <button
          onClick={handleBack}
          className="m-5 flex text-xl items-center text-[#ef4444] hover:text-[#450a0a] mb-4"
        >
          <FaArrowLeft size={20} className="mr-2" />
          Retour
        </button>
  
        <form
          action=""
          className="max-w-4xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
          onSubmit={handleSubmit}
        >
          <h2 className="text-2xl font-bold mb-6">Ajouter un Nouveau Service </h2>
  
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Formulaire existant */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Titre</label>
              <input
                type="text"
                name="title"
                placeholder="Entre un titre au service"
                className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
                onChange={handlChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">ref service</label>
              <input
                type="text"
                name="ref"
                placeholder="Entre la refence"
                className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
                onChange={handlChange}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Prix du service</label>
              <input
                type="text"
                name="price"
                placeholder="EntreLe prix"
                className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
                onChange={handlChange}
                required
              />
            </div>
                <div>
                    <label className='block text-sm font-medium text-gray-700'>description</label>
                    <input type='text'
                    name='description'
                    placeholder='Entre Adresse pour user' className='mt-1 p-2 block w-full border border-gray-400 rounded-md' onChange={handlChange} required/>
             
                         
                </div>
                <div>
                    <label className='block text-sm font-medium text-gray-700'>Telecharger une image  pour le service</label>
                    <input type='file'
                    name='image'
                    placeholder='Upload Image'
                    className='mt-1 p-2 block w-full border border-gray-400 rounded-md' onChange={handlChange}
                    required
                    />
                         
                </div>

          <div className="mt-4">
          <select
              name="competenceId"
              className="mt-1 w-full p-2 border border-gray-600 rounded-md"
              onChange={handlChange}
              required
            >
              <option value="">La Competence necessaire</option>
              {competences.map((dep, index) => (
                <option key={index} value={dep._id}>
                  {dep.competence}
                </option>
              ))}
            </select>
          </div>
                
          </div>
  
  
          <button
            type="submit"
            className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
          >
            Ajouter Le Service
          </button>
        </form>
      </div>
    );
  };
  
export default AddService