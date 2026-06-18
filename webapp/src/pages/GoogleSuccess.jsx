import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

function GoogleSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");

    if (token) {
      localStorage.setItem("token", token);
      navigate("/dashboard");
    }
  }, []);

  return <h2>Logging in...</h2>;
}

export default GoogleSuccess;