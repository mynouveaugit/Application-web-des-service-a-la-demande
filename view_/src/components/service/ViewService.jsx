import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaArrowLeft } from 'react-icons/fa';

const ViewService = () => {
  const { id } = useParams(); // Récupération de l'ID depuis l'URL
  const [service, setService] = useState(null); // Stocker les données du service
  const navigate = useNavigate();

  // Récupération des données du service
  useEffect(() => {
    const fetchService = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/api/service/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.data.success) {
          setService(response.data.service); // Mise à jour des données du service
        }
      } catch (error) {
        const errorMessage =
          error.response?.data?.error || 'Erreur lors du chargement du service.';
        alert(errorMessage);
      }
    };

    fetchService();
  }, [id]);

  // Retourner un message de chargement pendant la récupération
  if (!service) {
    return <p className="text-center mt-10 text-gray-600">Chargement des informations du service...</p>;
  }

  return (
    <div className="font-outfit bg-gray-100 w-full min-h-screen p-6">
      {/* Bouton de retour */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-xl text-red-500 hover:text-red-800 mb-4"
      >
        <FaArrowLeft size={20} className="mr-2" />
        Retour
      </button>

      {/* Détails du service */}
      <div className="max-w-4xl mx-auto bg-white p-8 shadow rounded-xl">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">{service.title}</h2>

        <div className="flex flex-col md:flex-row gap-6">
          <div>
            <img
              src={`http://localhost:3000/${service.image}`}
              alt={service.title}
              className="w-full h-auto max-h-64 rounded-md shadow"
            />
          </div>

          <div className="flex-grow">
            <p className="text-gray-700">
              <strong>Référence:</strong> {service.ref}
            </p>
            <p className="text-gray-700">
              <strong>Prix:</strong> {service.price} FCFA
            </p>
            <p className="text-gray-700">
              <strong>Description:</strong> {service.description}
            </p>
            <p className="text-gray-700">
              <strong>Compétence associée:</strong>{' '}
              {service.competenceId?.competence || 'Non spécifiée'}
            </p>
          </div>
        </div>

        {/* Dates et informations complémentaires */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div>
            <label className="text-sm font-medium text-gray-600">Date de création:</label>
            <p className="mt-1 text-gray-800">
              {new Date(service.createAt).toLocaleDateString()}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600">Dernière mise à jour:</label>
            <p className="mt-1 text-gray-800">
              {new Date(service.updateAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewService;
