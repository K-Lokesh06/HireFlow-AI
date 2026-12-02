import Layout from "../../components/Layout/Layout";
import CandidateTable from "../../components/CandidateTable/CandidateTable";

export default function Candidates() {

  return (
    <Layout>

      <div className="flex justify-between items-center mb-8">

        <h1 className="text-4xl font-bold text-blue-600">
          Candidates
        </h1>

        <button className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700">
          + Add Candidate
        </button>

      </div>


      <div className="bg-white rounded-xl shadow-md p-6">

        <input
          type="text"
          placeholder="Search candidates..."
          className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
        />

      </div>


      <CandidateTable />

    </Layout>
  );
}