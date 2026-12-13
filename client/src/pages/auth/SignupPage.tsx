import { Link, useNavigate } from "react-router";

import LoginScreen from "@/components/common/login-screen";
import { signup } from "@/api/auth-api";

const SignupPage = () => {
  const navigate = useNavigate();

  const handleSignup = async (username: string, password: string, fullName: string) => {
    const { token } = await signup(fullName, username, password);
    localStorage.setItem("token", token);
    navigate("/student/home");
  };

  return (
    <LoginScreen
      heading="Let's get started!"
      identifierPlaceholder="Username"
      onLogin={handleSignup}
      withName
      submitText="CREATE ACCOUNT"
      footer={
        <p className="text-center text-sm font-bold text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-foreground underline underline-offset-4">
            Log in
          </Link>
        </p>
      }
    />
  );
};

export default SignupPage;
