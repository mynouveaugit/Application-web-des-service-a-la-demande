import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
export const fetchDepartements = async ()=>{
    let departements
    try {
      const response = await  axios.get('http://localhost:3000/api/departement',{
        headers:{
          "Authorization":`Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if(response.data.success){

        departements = response.data.departements

      }
    } catch (error) {
      if(error.response && !error.response.data.succes){
        alert(error.response.data.error)
      }
      
    }
    return departements

   };



export const UserButtons = ({ _id,onUserDelete}) => {
  const [view, setView] = useState(true);

  const navigate = useNavigate();

  const handleDelete = async (id) => {
    const confirm = window.confirm("Voulez-vous vraiment supprimer ce utilisateur ?");
    if (confirm) {
      try {
        const response = await axios.delete(
          `http://localhost:3000/api/user/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );

        if (response.data.success) {
          // Supprime le département de la liste
          onUserDelete(id);
        }
      } catch (error) {
        if (error.response && !error.response.data.success) {
          alert(error.response.data.error);
        } else {
          alert("Erreur lors de la suppression du user.");
        }
      }
    }
  };

 


  return (
    <div className="flex space-x-3">
      <button
        className={`px-4 py-1 ${view? "bg-sky-600":"bg-orange-600"}  text-white`}
        onClick={() => {
          navigate(`/admin-dashboard/users/${_id}`);
        }}      >
      {view? "Voir User": "Non Vue!!"}
      </button>
      <button
        className="px-4 py-1 bg-green-600 text-white"
        onClick={() => navigate(`/admin-dashboard/users/edit/${_id}`)}
      >
        Edit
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


export const columns = [
  {
      name:"Num",
      selector:(row)=>row.sno,
      width:"100px"
  },
  {
      name:"Nom",
      selector:(row)=>row.name,
      sortable:true,
      width:"150px"

  },
  {
    name:"Téléphone",
    selector:(row)=>row.telephone,
    width:"150px"
  
  },
{
  name:"Date d'ajout",
  selector:(row)=>row.date,
  sortable:true,
  width:"150px"

},

  {
      name:"Action",
      selector:(row)=>row.action,
      center:"true",
  },
]
