import axios from "axios"
import { useEffect, useState } from "react";
import { FaCheckCircle, FaTimes } from "react-icons/fa";
import { useNavigate } from "react-router-dom"

export const columns = [
    {
        name:"T. Numero",
        selector:(row)=>row.sno,
         width:"4rem"
    },
    {
        name:"Titre",
        selector:(row)=>row.title,
        width:"14rem"
    },
    {
      name:"Competence",
      selector:(row)=>row.competence,
      width:"14rem"
  },
  {
    name:"Contact - Client",
    selector:(row)=>row.phone,
    width:"6rem"
},
{
  name:"Terminé",
  selector:(row)=>row.terminated,
  width:"7rem"
},
    {
        name:"Action",
        selector:(row)=>row.action,
        center:"true",
    },
]

export const ServiceButtons = ({ service, onServiceDelete }) => {
  const navigate = useNavigate();
  const _id = service._id
  const [servicePost, setServicePost] = useState(null); // Stocker les données du service

  useEffect(() => {
    const fetchServiceData = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/api/servicepost/${_id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          console.log("ServicePost récupéré :", response.data.servicePost);
          setServicePost(response.data.servicePost);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des données :", error);
        alert(error.response?.data?.error || "Une erreur est survenue.");
      }
    };

    fetchServiceData();
  }, [_id]); // Ajouter _id comme dépendance pour éviter les boucles infinies
  const handleDelete = async (id) => {
    const confirm = window.confirm("Voulez-vous vraiment supprimer cette tâche ?");
    if (confirm) {
      try {
        const response = await axios.delete(
          `http://localhost:3000/api/servicepost/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
  
        console.log("Réponse du backend :", response);
  
        if (response.data.success) {
          alert("Suppression réussie !");
          onServiceDelete(id);
        }
      } catch (error) {
        console.error("Erreur lors de la suppression :", error);
  
    
      }
    }
  };
  

  return (
    <div className="flex space-x-3">
      <button
      className={"px-4 py-1 bg-sky-600  text-white"}
      onClick={() => {
        navigate(`/admin-dashboard/tache/${_id}`);
      }} >
          Voir Tache
    </button>
 
    <button
      className="px-4 py-1 bg-red-600 text-white"
      onClick={() => handleDelete(_id)}
    >
      delete
    </button>
    </div>
  );
};


