import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-5">
        <h1>
          Welcome Ganesh 👋
        </h1>

        <hr />

        <p>
          Authentication System Successfully
          Running
        </p>

        <p>
          React + Node.js + MySQL +
          Google OAuth
        </p>

        <button
          className="btn btn-danger"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Dashboard;