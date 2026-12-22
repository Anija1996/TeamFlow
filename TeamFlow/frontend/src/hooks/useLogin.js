
import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import useAuth from "./useAuth";

function useLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = useCallback(async (email, password, selectedRole, rememberMe) => {
    setError("");
    setLoading(true);

    try {
      const result = await loginUser({ email, password });
      const { token, ...user } = result.data;

      if (user.role !== selectedRole) {
        throw new Error("The selected role does not match your account.");
      }

      login({ token, user }, rememberMe);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [login, navigate]);

  return { handleLogin, loading, error };
}

export default useLogin;
