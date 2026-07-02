import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  return (
    <div className="w-full bg-white border-b shadow-sm px-6 py-4 flex items-center justify-between">
      
      {/* LEFT: TITLE */}
      <h1
        className="text-xl font-bold cursor-pointer text-blue-600"
        onClick={() => navigate("/")}
      >
        RMG Bench Portal
      </h1>

    </div>
  );
}

export default Navbar;