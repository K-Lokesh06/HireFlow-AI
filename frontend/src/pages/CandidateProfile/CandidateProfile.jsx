import Layout from "../../components/Layout/Layout";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";


export default function CandidateProfile() {

  const { id } = useParams();

  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    fetchCandidate();
  }, [id]);



  const fetchCandidate = async () => {

    try {

      const response = await axios.get(
        `http://127.0.0.1:8000/candidate/${id}`
      );

      console.log("Candidate Data:", response.data);

      setCandidate(response.data);


    } catch(error) {

      console.error(
        "Candidate Fetch Error:",
        error
      );


    } finally {

      setLoading(false);

    }

  };



  if(loading){

    return(
      <Layout>

        <div className="text-center mt-20 text-2xl font-semibold">
          Loading Candidate...
        </div>

      </Layout>
    );

  }



  if(!candidate){

    return(
      <Layout>

        <div className="text-center mt-20 text-2xl text-red-600">
          Candidate Not Found
        </div>

      </Layout>
    );

  }




  return (

    <Layout>

      <div className="max-w-6xl mx-auto">


        <h1 className="text-4xl font-bold text-blue-600 mb-8">
          Candidate Profile
        </h1>



        {/* Candidate Details */}

        <div className="bg-white rounded-xl shadow-lg p-8">


          <div className="flex items-center gap-6">


            <img

              src={`https://ui-avatars.com/api/?name=${candidate.name}&background=2563eb&color=fff&size=120`}

              className="w-28 h-28 rounded-full"

              alt="candidate"

            />



            <div>


              <h2 className="text-3xl font-bold">

                {candidate.name}

              </h2>



              <p className="text-gray-600 mt-2">

                📧 {candidate.email}

              </p>



              <p className="text-gray-600">

                📱 {candidate.phone}

              </p>



              <p className="text-blue-600 font-semibold mt-2">

                💼 Applied Role: {candidate.job}

              </p>
              <p className="mt-3 font-semibold">
Status:

<span className="ml-2 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">

{candidate.status || "Applied"}

</span>

</p>


            </div>


          </div>


        </div>




        {/* ATS SCORE */}


        <div className="bg-white rounded-xl shadow-lg p-8 mt-6">


          <h2 className="text-2xl font-bold mb-5">
            ATS Score
          </h2>



          <div className="flex items-center gap-6">


            <div className="text-5xl font-bold text-blue-600">

              {candidate.ats_score}%

            </div>



            <div className="flex-1">


              <div className="w-full bg-gray-200 rounded-full h-5">


                <div

                  className="bg-blue-600 h-5 rounded-full"

                  style={{
                    width:`${candidate.ats_score}%`
                  }}

                >

                </div>


              </div>


            </div>


          </div>


        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 mt-6">

<h2 className="text-2xl font-bold mb-4">
Update Candidate Status
</h2>


<select
className="border p-3 rounded-lg"
value={candidate.status || "Applied"}

onChange={async(e)=>{

await axios.put(
`http://127.0.0.1:8000/candidate/${id}/status`,
null,
{
params:{
status:e.target.value
}
}
);


setCandidate({
...candidate,
status:e.target.value
});


}}

>


<option>
Applied
</option>

<option>
Under Review
</option>

<option>
Shortlisted
</option>

<option>
Interview Scheduled
</option>

<option>
Rejected
</option>


</select>


</div>




        {/* SKILLS */}


        <div className="bg-white rounded-xl shadow-lg p-8 mt-6">


          <h2 className="text-2xl font-bold mb-5">
            Technical Skills
          </h2>



          <div className="flex flex-wrap gap-3">

{
(
candidate.skills ||
candidate.detected_skills ||
candidate.matched_skills ||
[]
).length > 0

?

(
candidate.skills ||
candidate.detected_skills ||
candidate.matched_skills
).map((skill,index)=>(

<span
key={index}
className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-semibold"
>

{skill}

</span>

))

:

<p>
No skills found
</p>

}

</div>


        </div>





        {/* MATCH DETAILS */}


        <div className="grid md:grid-cols-2 gap-6 mt-6">



          <div className="bg-green-50 rounded-xl shadow-lg p-6">


            <h2 className="text-2xl font-bold text-green-700 mb-4">

              ✅ Matched Skills

            </h2>



            {

            candidate.matched_skills?.length > 0

            ?

            candidate.matched_skills.map((skill,index)=>(

              <p key={index} className="mb-2">

                ✅ {skill}

              </p>

            ))

            :

            <p>
              No matched skills
            </p>

            }


          </div>





          <div className="bg-red-50 rounded-xl shadow-lg p-6">


            <h2 className="text-2xl font-bold text-red-700 mb-4">

              ❌ Missing Skills

            </h2>



            {

            candidate.missing_skills?.length > 0

            ?

            candidate.missing_skills.map((skill,index)=>(

              <p key={index} className="mb-2">

                ❌ {skill}

              </p>

            ))

            :

            <p>
              No missing skills
            </p>

            }


          </div>


        </div>






        {/* RESUME */}


        <div className="bg-white rounded-xl shadow-lg p-8 mt-6">


          <h2 className="text-2xl font-bold mb-4">

            Resume Preview

          </h2>



          <div className="bg-gray-50 border rounded-lg p-5 max-h-96 overflow-y-auto whitespace-pre-wrap">


            {

            candidate.resume_text

            ?

            candidate.resume_text

            :

            "Resume preview not available."

            }


          </div>


        </div>



      </div>


    </Layout>

  );

}