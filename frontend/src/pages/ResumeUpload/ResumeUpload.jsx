import Layout from "../../components/Layout/Layout";
import { UploadCloud, FileText } from "lucide-react";
import { useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../supabase";
import { api } from "../../api";

const MAX_RESUME_SIZE_BYTES = 4 * 1024 * 1024;

export default function ResumeUpload() {

  
  const [file, setFile] = useState(null);
  const [jobs, setJobs] = useState([]);
  useEffect(() => {
  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from("jobs")
        .select("id, title, department, skills, experience")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setJobs(data || []);

      console.log("RESUME UPLOAD JOBS:", data);
    } catch (error) {
      console.error("Error loading jobs:", error);
    }
  };

  fetchJobs();
}, []);
  const [selectedJob, setSelectedJob] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();



  // Select Resume
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;

    if (selectedFile && selectedFile.size > MAX_RESUME_SIZE_BYTES) {
      alert("Please select a PDF smaller than 4 MB.");
      e.target.value = "";
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };




  // Upload Resume
  const handleAnalyze = async () => {


    if (!file) {

      alert("Please select a resume first.");

      return;

    }



    setLoading(true);



    const formData = new FormData();

    const {
    data: { user },
    error
} = await supabase.auth.getUser();

if (error || !user) {
    alert("Please login again.");
    return;
}

    const { data: { session }, error: sessionError } =
  await supabase.auth.getSession();

if (sessionError || !session) {
  alert("Please log in again.");
  return;
}

formData.append("access_token", session.access_token);

    formData.append(
      "file",
      file
    );


    formData.append(
      "job",
      selectedJob
    );

    formData.append("user_id", user.id);
formData.append("account_email", user.email);

    try {


      const response = await api.post(
        "/upload-resume",

        formData,

        {
          headers:{
            "Content-Type":"multipart/form-data"
          }
        }

      );



      console.log(
  "AI Analysis Data:",
  JSON.stringify(response.data, null, 2)
);



      navigate(
        "/ai-analysis",
        {
          state:{
            resumeData: response.data
          }
        }
      );



    }

    catch(error){


      console.error(
        "Upload Error:",
        error
      );


      alert(
        "Resume upload failed. Check backend."
      );


    }


    finally{

      setLoading(false);

    }


  };




  return (

    <Layout>


      <h1 className="text-4xl font-bold text-blue-600 mb-3">

        Resume Upload

      </h1>



      <p className="text-gray-500 mb-8">

        Upload candidate resumes for AI-powered analysis.

      </p>





      <div className="bg-white rounded-xl shadow-md p-8 max-w-2xl">



        {/* Job Selection */}

        <div className="mb-6">


          <label className="block text-lg font-semibold mb-2">

            Select Job Position

          </label>



          <select
    value={selectedJob}
    onChange={(e) => setSelectedJob(e.target.value)}
    className="w-full border rounded-lg p-3"
>
    <option value="" disabled>
    Select Job Position
</option>

    {jobs.map((job) => (
        <option
            key={job.id}
            value={job.title}
        >
            {job.title}
        </option>
    ))}
</select>


        </div>






        {/* Upload Box */}


        <label

          className="
          border-2 border-dashed border-blue-400
          rounded-xl
          h-64
          flex
          flex-col
          items-center
          justify-center
          cursor-pointer
          hover:bg-blue-50
          transition
          "

        >


          <UploadCloud

            size={60}

            className="text-blue-600"

          />



          <p className="mt-4 text-lg font-semibold">

            Drop your resume here

          </p>



          <p className="text-gray-500">

            or click to browse PDF/DOCX

          </p>




          <input

            type="file"

            className="hidden"

            accept=".pdf,application/pdf"

            onChange={handleFileChange}

          />



        </label>






        {
          file && (

          <div className="mt-6 bg-slate-100 p-4 rounded-lg flex items-center gap-3">


            <FileText

              className="text-blue-600"

            />



            <div>


              <p className="font-semibold">

                {file.name}

              </p>



              <p className="text-sm text-gray-500">

                Ready for AI Analysis

              </p>


            </div>



          </div>

          )
        }







        <button


          disabled={!file || loading}


          onClick={handleAnalyze}



          className="
          mt-6
          w-full
          bg-blue-600
          text-white
          py-3
          rounded-lg
          font-semibold
          hover:bg-blue-700
          disabled:bg-gray-300
          "

        >


          {
            loading
            ? "Analyzing Resume..."
            : "Analyze Resume with AI 🚀"
          }



        </button>





      </div>




    </Layout>

  );

}