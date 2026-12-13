import { Link, useNavigate } from "react-router";

import LoginScreen from "@/components/common/login-screen";
import { login } from "@/api/auth-api";

const LoginPage = () => {
  const navigate = useNavigate();

  const handleLogin = async (identifier: string, password: string) => {
    const { token } = await login(identifier, password);

    localStorage.setItem("token", token);

    // Redirect to Student Home after successful login
    navigate("/student/home");
  };

  return (
    <LoginScreen
      heading="Welcome back!"
      identifierPlaceholder="Username"
      onLogin={handleLogin}
      footer={
        <p className="text-center text-sm font-bold text-gray-600">
          No account yet?{" "}
          <Link
            to="/signup"
            className="text-foreground underline underline-offset-4"
          >
            Create one
          </Link>
        </p>
      }
    />
  );
};

export default LoginPage;
