import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, Pencil, Trash2 } from "lucide-react";


export default function CandidateTable() {

  const navigate = useNavigate();

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);


  // Fetch Candidates
  const fetchCandidates = async () => {

    try {

      const response = await axios.get(
        "http://127.0.0.1:8000/candidates"
      );

      setCandidates(response.data);


    } catch(error){

      console.error(
        "Error fetching candidates:",
        error
      );

    }
    finally{

      setLoading(false);

    }

  };



  useEffect(()=>{

    fetchCandidates();

  },[]);


  // View Candidate Profile
const viewCandidate = (id) => {
  navigate(`/candidate-profile/${id}`);
};




  // Delete Candidate

  const deleteCandidate = async(id)=>{


    const confirmDelete = window.confirm(
      "Are you sure you want to delete this candidate?"
    );


    if(!confirmDelete){
      return;
    }



    try{


      const user = JSON.parse(
        localStorage.getItem("user")
      );


      await axios.delete(
        `http://127.0.0.1:8000/candidate/${id}?user_id=${user.id}`
      );


      alert(
        "Candidate deleted successfully"
      );


      fetchCandidates();


    }
    catch(error){


      console.error(
        "Delete error:",
        error
      );


      alert(
        "Failed to delete candidate"
      );

    }


  };




  if(loading){

    return (

      <div className="bg-white rounded-xl shadow-md p-6 mt-6 text-center">

        Loading candidates...

      </div>

    );

  }





  return (

    <div className="bg-white rounded-xl shadow-md overflow-hidden mt-6">


      <table className="w-full">


        <thead className="bg-slate-100">


          <tr>


            <th className="text-left p-4">
              Name
            </th>


            <th className="text-left p-4">
              Job
            </th>


            <th className="text-left p-4">
              Skills
            </th>


            <th className="text-left p-4">
              ATS Score
            </th>


            <th className="text-left p-4">
              Status
            </th>


            <th className="text-left p-4">
              Actions
            </th>


          </tr>


        </thead>



        <tbody>


        {
          candidates.length > 0 ?


          candidates.map((candidate)=>(


            <tr
              key={candidate.id}
              className="hover:bg-slate-50 border-b"
            >


              <td className="p-4 font-semibold">

                {candidate.name}

              </td>



              <td className="p-4">

                {candidate.job}

              </td>



              <td className="p-4">

                {
                  Array.isArray(candidate.skills)

                  ?

                  candidate.skills.join(", ")

                  :

                  candidate.skills

                }

              </td>




              <td className="p-4">

                <span className="font-bold text-blue-600">

                  {candidate.ats_score}%

                </span>

              </td>





              <td className="p-4">


                <span
                className={
                  `
                  px-3 py-1 rounded-full text-sm font-semibold
                  ${
                    candidate.ats_score >=80

                    ?

                    "bg-green-100 text-green-700"

                    :

                    candidate.ats_score >=50

                    ?

                    "bg-yellow-100 text-yellow-700"

                    :

                    "bg-red-100 text-red-700"

                  }
                  `
                }
                >


                {
                  candidate.ats_score >=80

                  ?

                  "Shortlisted"

                  :

                  candidate.ats_score >=50

                  ?

                  "Review"

                  :

                  "Rejected"
                }


                </span>


              </td>






              <td className="p-4">


                <div className="flex gap-4">


                  {/* VIEW */}

                  <button
                  onClick={() =>
                    viewCandidate(candidate.id)
                  }
                  >

                    <Eye
                    size={18}
                    className="text-blue-600 hover:text-blue-800 cursor-pointer"
                    />

                  </button>





                  {/* EDIT */}

                  <button>

                    <Pencil
                    size={18}
                    className="text-yellow-600 hover:text-yellow-800 cursor-pointer"
                    />

                  </button>






                  {/* DELETE */}

                  <button
                  onClick={() =>
                    deleteCandidate(candidate.id)
                  }
                  >

                    <Trash2
                    size={18}
                    className="text-red-600 hover:text-red-800 cursor-pointer"
                    />

                  </button>



                </div>


              </td>



            </tr>


          ))



          :



          (

            <tr>

              <td
              colSpan="6"
              className="text-center p-8 text-gray-500"
              >

                No candidates found.

              </td>

            </tr>

          )


        }


        </tbody>


      </table>


    </div>

  );

}