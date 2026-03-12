import React, { useEffect, useState } from 'react';
import { fetchDepartements } from '../../utils/UserHelper';
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';

const Edit = () => {
  const [departements, setDepartements] = useState([]);
  const [competences, setCompetences] = useState([]);
  const [selectedCompetences, setSelectedCompetences] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    telephone: '',
    email: '',
    adresse: '',
    password: '',
    role: '',
    competences: [],
    profil:'',
  });

  const [image, setImage] = useState(null); // État pour gérer l'image sélectionnée

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const navigate = useNavigate();
  const { id } = useParams();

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
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des compétences :', error);
      }
    };
    
    fetchCompetences();
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/api/user/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );

        if (response.data.success) {
          const user = response.data.user;
          setFormData({
            name: user.name,
            telephone: user.telephone || '',
            email: user.email,
            adresse: user.adresse || '',
            password: '', // Ne pas afficher le hash
            role: user.role || '',
            profil: user.profil || '',
            competences: user.competences || [],
          });
        
          if (user.competences && user.competences.length > 0) 
            user.competences.forEach((competenceId) => {
              console.log("compId:",competenceId.competenceId
              );

           setSelectedCompetences((prev) => [...prev, competenceId.competenceId._id]);
          });
          console.log("Traitement de la compétence :", selectedCompetences);

          
        }
      } catch (error) {
        console.error('Erreur lors de la récupération de l\'utilisateur :', error);
      }
    };

    fetchUser();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleCheckboxChange = (e, competenceId) => {
    if (e.target.checked) {
      setSelectedCompetences((prev) => [...prev, competenceId]);
      console.log(selectedCompetences)
    } else {
      setSelectedCompetences((prev) =>
        prev.filter((id) => id !== competenceId)
      );
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('telephone', formData.telephone);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('adresse', formData.adresse);
      formDataToSend.append("profil", formData.profil);
      if (formData.password) formDataToSend.append('password', formData.password);
      formDataToSend.append('role', formData.role);

      selectedCompetences.forEach((competence) => {
        formDataToSend.append("competences", competence);
      });
          if (image) formDataToSend.append('image', image); // Ajout de l'image

      const response = await axios.put(
        `http://localhost:3000/api/user/${id}`,
        formDataToSend,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        navigate('/admin-dashboard/users');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour :', error);
    }
  };
  const handleBack = () => {
    navigate(-1);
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
        onSubmit={handleSubmit}
        className="max-w-4xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
      >
        <h2 className="text-2xl font-bold mb-6">Modifier l'utilisateur</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nom</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Téléphone</label>
            <input
              type="text"
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Adresse</label>
            <input
              type="text"
              name="adresse"
              value={formData.adresse}
              onChange={handleChange}
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Mot de passe</label>
            <input
              type="password"
              name="password"
              placeholder="Laisser vide pour ne pas modifier"
              onChange={handleChange}
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Rôle</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              required
            >
              <option value="">Sélectionner un rôle</option>
              <option value="admin">Admin</option>
              <option value="employee">Employé</option>
              <option value="customer">Client</option>
            </select>
          </div>
          <div>
        <label className="block text-sm font-medium text-gray-700">Image de profil</label>
        <input
          type="file"
          name="image"
          accept="image/*"
          onChange={handleImageChange}
          className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
        />
      </div>
      <div>
              <label className="block text-sm font-medium text-gray-700">Profil</label>
            <input
                type="text"
                name="profil"
                value={formData.profil}
                className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
                onChange={handleChange}
              />
            </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">Compétences</label>
          <div className="grid grid-cols-2 gap-4 mt-2">
            {competences.map((competence) => (
              <label key={competence._id} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={selectedCompetences.includes(competence._id)}
                  onChange={(e) => handleCheckboxChange(e, competence._id)}
                  className="form-checkbox"
                />
                <span>{competence.competence}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          Mettre à jour
        </button>
      </form>
    </div>
  );
};

export default Edit;
