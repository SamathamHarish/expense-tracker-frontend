import {useState} from "react";
import {Link} from "react-router-dom";
import { loginUser } from "../services/authService";
import { useNavigate } from "react-router-dom";
import {useAuth} from "../context/useAuth.js";

function Login(){
    const { login } = useAuth();

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const[formData,setFormData]=useState({
        email:"",
        password:""
    });

    const handleChange=(e)=>{
        setFormData({...formData,[e.target.name]:e.target.value});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        try {
            setLoading(true);

            const response = await loginUser(formData);

            console.log("Login successful:", response);

            localStorage.setItem("token", response.token);
            localStorage.setItem("user", JSON.stringify({
                id: response.id,
                name: response.name,
                email: response.email
            }));

            login(response);

            navigate("/dashboard");

        } catch (error) {
            console.error("Login error:", error);

            setError(
                error.response?.data?.message ||
                "Invalid email or password"
            );

        } finally {
            setLoading(false);
        }
    };

    return(
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">

            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">

                <h1 className="text-3xl font-bold text-center text-slate-800">
                    Welcome Back
                </h1>

                <p className="text-center text-slate-500 mt-2 mb-8">
                    Login to manage your expenses
                </p>

                <form onSubmit={handleSubmit} className="space-y-5 flex items-center flex-col">

                    <div>
                        <label className="block text-sm font-medium mb-2 text-center">
                            Email
                        </label>

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required
                            className="input-field"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2 text-center">
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            required
                            className="input-field"
                        />
                    </div>

                    {error && (
                        <p className="text-red-500 text-sm">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="primary-button w-100 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <p className="text-center text-sm text-slate-600 mt-6">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="text-blue-600 font-semibold hover:underline"
                    >
                        Register
                    </Link>
                </p>

            </div>

        </div>
    );
}
export default Login;