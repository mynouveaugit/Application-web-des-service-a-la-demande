import React, { useEffect, useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { columns, ServiceButtons } from '../../utils/ServiceHelper';
import axios from 'axios';
import { io } from 'socket.io-client';

const ServiceList = () => {
  const [Services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filteredServices, setFilteredServices] = useState([]);

  const fetchServices = async () => {
 
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3000/api/service', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.data.success) {
        const data = response.data.services.map((Service,index) => ({
          _id: Service._id,
          sno: index + 1,
          title: Service.title || 'N/A',
          competence: Service.competenceId.competence|| 'N/A',
          updateAt: Service.updateAt ? new Date(Service.updateAt) : new Date(),
          action: (
            <ServiceButtons
              _id={Service._id}
              onServiceDelete={handleDelete}
            />
          ),
        }));

        // Trier les voyages par date de mise à jour
        const sortedData = data.sort((a, b) => b.updateAt - a.updateAt);

        // Réattribuer les indices après le tri
        const indexedData = sortedData.map((Service, index) => ({
          ...Service,
          sno: index + 1, // Commence à 1
        }));

        setServices(indexedData);
        setFilteredServices(indexedData);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des voyages:', error);
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => {
    // Socket.IO pour les notifications en temps réel
    const socket = io('http://localhost:3000'); // Remplacez par votre backend URL

    // Écoute les événements de mise à jour des utilisateurs
    socket.on('Service_added', (newService) => {
      console.log('Nouvel Voyage reçu via socket:',newService);


      fetchServices()
    });

    return () => socket.disconnect(); // Nettoyage
  }, []);

  useEffect(() => {
  
    fetchServices();
  }, []);

  const handleDelete = (id) => {
    fetchServices();
  };

  const filterServices = (e) => {
    const search = e.target.value.toLowerCase();
    const filtered = Services.filter(
      (Service) =>
        Service.title.toLowerCase().includes(search)||
      Service.competence.toLowerCase().includes(search)
    );
    setFilteredServices(filtered);
  };

  return (
    <div className="font-outfit p-5 relative z-[1]">
      <div className="text-center">
        <h3 className="text-2xl font-bold">Gestion des Services</h3>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-5">
        <div className="relative w-[60%] md:w-auto">
          <FaSearch
            size={18}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-800"
          />
          <input
            type="text"
            className="w-full bg-transparent placeholder:text-slate-800 text-slate-700 md:text-[16px] border border-slate-500 rounded-md pl-10 pr-10 py-2 focus:outline-none hover:border-slate-700 shadow-sm focus:shadow text-[12px]"
            placeholder="Recherche Titre ou competence"
            onChange={filterServices}
          />
        </div>
        <Link
          to="/admin-dashboard/add-service"
          className="shadow-md text-xl px-4 py-2 bg-[#ef4444] m-5 rounded text-white w-full md:w-auto text-center"
        >
          Nouveau Service
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center">Chargement...</div>
      ) : (
        <div className="w-full">
          <DataTable
            columns={columns}
            data={filteredServices}
            customStyles={customStyles}
            pagination
          />
        </div>
      )}
    </div>
  );
};

// Styles personnalisés pour DataTable
const customStyles = {
  rows: {
    style: {
      fontSize: '18px',
    },
  },
  headCells: {
    style: {
      backgroundColor: '#ef4444',
      fontSize: '17px',
      color: 'white',
    },
  },
  cells: {
    style: {
      fontSize: '16px',
    },
  },
};

export default ServiceList;
