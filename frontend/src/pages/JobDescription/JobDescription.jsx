import Layout from "../../components/layout/layout";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, FileText } from "lucide-react";


export default function JobDescription() {


    const navigate = useNavigate();


    const [jobTitle, setJobTitle] = useState("");
    const [department, setDepartment] = useState("");
    const [experience, setExperience] = useState("");
    const [description, setDescription] = useState("");



    const handleCreateJob = () => {


        if(
            !jobTitle ||
            !department ||
            !experience ||
            !description
        ){

            alert("Please fill all job details");
            return;

        }



        const jobData = {


            title: jobTitle,

            department: department,

            experience: experience,

            description: description


        };



        console.log(jobData);



        alert("Job Created Successfully 🚀");


        // Move to Resume Upload

        navigate("/resume-upload", {

            state:{
                jobData:jobData
            }

        });


    };



    return (


        <Layout>


            <h1 className="text-4xl font-bold text-blue-600 mb-3">

                Create Job Description

            </h1>


            <p className="text-gray-500 mb-8">

                Create a job role to evaluate candidate resumes using AI.

            </p>




            <div className="bg-white shadow-xl rounded-xl p-8 max-w-3xl">



                {/* Job Title */}

                <div className="mb-5">


                    <label className="font-semibold">

                        Job Title

                    </label>


                    <div className="flex items-center border rounded-lg mt-2">


                        <Briefcase 
                            className="ml-3 text-gray-400"
                        />


                        <input

                            type="text"

                            placeholder="Example: AI Engineer"

                            value={jobTitle}

                            onChange={(e)=>setJobTitle(e.target.value)}

                            className="w-full p-3 outline-none"

                        />


                    </div>


                </div>





                {/* Department */}

                <div className="mb-5">


                    <label className="font-semibold">

                        Department

                    </label>


                    <select

                        value={department}

                        onChange={(e)=>setDepartment(e.target.value)}

                        className="w-full border rounded-lg p-3 mt-2"

                    >

                        <option value="">
                            Select Department
                        </option>

                        <option>
                            Artificial Intelligence
                        </option>


                        <option>
                            Software Development
                        </option>


                        <option>
                            Data Analytics
                        </option>


                        <option>
                            Machine Learning
                        </option>


                    </select>


                </div>





                {/* Experience */}

                <div className="mb-5">


                    <label className="font-semibold">

                        Experience Required

                    </label>


                    <input

                        type="text"

                        placeholder="Example: 2+ Years"

                        value={experience}

                        onChange={(e)=>setExperience(e.target.value)}

                        className="w-full border rounded-lg p-3 mt-2"

                    />


                </div>





                {/* Description */}


                <div className="mb-5">


                    <label className="font-semibold">

                        Job Description

                    </label>



                    <textarea

                        rows="6"

                        placeholder="Enter required skills, responsibilities and requirements..."

                        value={description}

                        onChange={(e)=>setDescription(e.target.value)}

                        className="w-full border rounded-lg p-3 mt-2"

                    />


                </div>






                <button


                    onClick={handleCreateJob}


                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"


                >


                    <FileText 
                        className="inline mr-2"
                    />


                    Create Job 🚀


                </button>




            </div>



        </Layout>


    );


}