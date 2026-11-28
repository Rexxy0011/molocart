import React from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const EyeIcon = ({ open }) =>
  open ? (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

const Login = () => {
  const { setShowUserLogin, setUser, setUserToken, axios, navigate } =
    useAppContext();
  // "login" | "register" | "forgot" | "reset"
  const [state, setState] = React.useState("login");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [devOtp, setDevOtp] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      if (state === "forgot") {
        const { data } = await axios.post("/api/user/forgot-password", { email });
        if (data.success) {
          toast.success(data.message);
          setDevOtp(data.devOtp || "");
          setOtp("");
          setPassword("");
          setState("reset");
        } else {
          toast.error(data.message);
        }
        return;
      }

      if (state === "reset") {
        const { data } = await axios.post("/api/user/reset-password", {
          email,
          otp,
          newPassword: password,
        });
        if (data.success) {
          toast.success(data.message);
          setOtp("");
          setDevOtp("");
          setPassword("");
          setState("login");
        } else {
          toast.error(data.message);
        }
        return;
      }

      const { data } = await axios.post(`/api/user/${state}`, {
        name,
        email,
        password,
      });

      if (data.success) {
        setUserToken(data.token);
        setUser(data.user);
        setShowUserLogin(false);
        navigate("/");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const titleMap = {
    login: "Login",
    register: "Sign Up",
    forgot: "Forgot Password",
    reset: "Reset Password",
  };

  const buttonMap = {
    login: "Login",
    register: "Create Account",
    forgot: "Send Reset Code",
    reset: "Reset Password",
  };

  return (
    <div
      onClick={() => setShowUserLogin(false)}
      className="fixed top-0 bottom-0 left-0 right-0 z-30 flex items-center text-sm text-gray-600 bg-black/50"
    >
      <form
        onSubmit={onSubmitHandler}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col gap-4 m-auto items-start p-8 py-12 w-80 sm:w-[352px] text-gray-500 rounded-lg shadow-xl border border-gray-200 bg-white"
      >
        <p className="text-2xl font-medium m-auto">
          <span className="text-primary">User</span> {titleMap[state]}
        </p>

        {state === "register" && (
          <div className="w-full">
            <p>Name</p>
            <input
              onChange={(e) => setName(e.target.value)}
              value={name}
              placeholder="type here"
              className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
              type="text"
              required
            />
          </div>
        )}

        <div className="w-full">
          <p>Email</p>
          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="type here"
            className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
            type="email"
            disabled={state === "reset"}
            required
          />
        </div>

        {state === "reset" && (
          <>
            {devOtp && (
              <div className="w-full text-xs bg-primary/10 border border-primary/30 text-gray-700 rounded p-2.5">
                Dev reset code: <span className="font-semibold tracking-widest text-primary">{devOtp}</span>
              </div>
            )}
            <div className="w-full">
              <p>6-Digit Reset Code</p>
              <input
                onChange={(e) => setOtp(e.target.value)}
                value={otp}
                placeholder="enter 6-digit code"
                maxLength={6}
                className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary tracking-widest"
                type="text"
                required
              />
            </div>
          </>
        )}

        {state !== "forgot" && (
          <div className="w-full">
            <p>{state === "reset" ? "New Password" : "Password"}</p>
            <div className="relative mt-1">
              <input
                onChange={(e) => setPassword(e.target.value)}
                value={password}
                placeholder={state === "reset" ? "enter new password" : "type here"}
                className="border border-gray-200 rounded w-full p-2 pr-10 outline-primary"
                type={showPassword ? "text" : "password"}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
            {state === "login" && (
              <p className="text-right mt-1.5">
                <span
                  onClick={() => {
                    setDevOtp("");
                    setState("forgot");
                  }}
                  className="text-primary text-xs cursor-pointer hover:underline"
                >
                  Forgot password?
                </span>
              </p>
            )}
          </div>
        )}

        {state === "register" ? (
          <p>
            Already have account?{" "}
            <span
              onClick={() => setState("login")}
              className="text-primary cursor-pointer"
            >
              click here
            </span>
          </p>
        ) : state === "login" ? (
          <p>
            Create an account?{" "}
            <span
              onClick={() => setState("register")}
              className="text-primary cursor-pointer"
            >
              click here
            </span>
          </p>
        ) : (
          <p>
            Remembered your password?{" "}
            <span
              onClick={() => {
                setDevOtp("");
                setState("login");
              }}
              className="text-primary cursor-pointer"
            >
              Back to login
            </span>
          </p>
        )}

        <button className="bg-primary hover:bg-primary-dull transition-all text-white w-full py-2 rounded-md cursor-pointer">
          {buttonMap[state]}
        </button>
      </form>
    </div>
  );
};

export default Login;
