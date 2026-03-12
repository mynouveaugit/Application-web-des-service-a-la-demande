import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate, useParams } from 'react-router-dom';

const EditService = () => {
  const [competences, setCompetences] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    ref: "",
    price: "",
    description: "",
    competenceId: "",
    image: null, // Image pour l'upload
  });

  const { id } = useParams(); // Récupérer l'id du service depuis l'URL
  const navigate = useNavigate();

  useEffect(() => {
    // Récupérer les compétences depuis l'API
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
        if (error.response && !error.response.data.success) {
          alert(error.response.data.error);
        }
      }
    };

    // Récupérer les détails du service depuis l'API
    const fetchServiceDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/service/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.data.success) {
          const service = response.data.service;
          setFormData({
            title: service.title,
            ref: service.ref,
            price: service.price,
            description: service.description,
            competenceId: service.competenceId._id, // Assurez-vous que competenceId existe
            image: null, // Image laissée vide pour une éventuelle mise à jour
          });
        }
      } catch (error) {
        if (error.response && !error.response.data.success) {
          alert(error.response.data.error);
        }
      }
    };

    fetchCompetences();
    fetchServiceDetails();
  }, [id]);

  // Gérer les changements des champs de formulaire
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === 'image') {
      setFormData((prevData) => ({ ...prevData, [name]: files[0] }));
    } else {
      setFormData((prevData) => ({ ...prevData, [name]: value }));
    }
  };

  // Envoyer les données mises à jour au serveur
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append("title", formData.title);
    form.append("ref", formData.ref);
    form.append("price", formData.price);
    form.append("description", formData.description);
    form.append("competenceId", formData.competenceId);

    if (formData.image) {
      form.append("image", formData.image); // Ajout de l'image si présente
    }

    try {
      const response = await axios.put(`http://localhost:3000/api/service/${id}`, form, {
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
        className="max-w-4xl shadow-2xl mx-auto bg-white p-8 rounded-xl w-[90%] font-outfit mb-2"
        onSubmit={handleSubmit}
      >
        <h2 className="text-2xl font-bold mb-6">Modifier le Service</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Titre</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              placeholder="Titre du service"
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Référence</label>
            <input
              type="text"
              name="ref"
              value={formData.ref}
              placeholder="Référence"
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Prix</label>
            <input
              type="text"
              name="price"
              value={formData.price}
              placeholder="Prix"
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <input
              type="text"
              name="description"
              value={formData.description}
              placeholder="Description"
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Télécharger une nouvelle image</label>
            <input
              type="file"
              name="image"
              className="mt-1 p-2 block w-full border border-gray-400 rounded-md"
              onChange={handleChange}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Compétence associée</label>
            <select
              name="competenceId"
              value={formData.competenceId}
              className="mt-1 w-full p-2 border border-gray-600 rounded-md"
              onChange={handleChange}
              required
            >
              <option value="">Choisir une compétence</option>
              {competences.map((comp) => (
                <option key={comp._id} value={comp._id}>
                  {comp.competence}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full mt-5 bg-[#ef4444] hover:bg-[#450a0a] text-white font-bold py-2 px-4 rounded-md"
        >
          Modifier le Service
        </button>
      </form>
    </div>
  );
};

export default EditService;
