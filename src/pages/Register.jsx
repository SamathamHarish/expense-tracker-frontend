import {useState} from "react";
import { Link } from "react-router-dom";
import {registerUser} from "../services/authService.js";
import {useNavigate} from "react-router-dom";

function Register(){

    const navigate=useNavigate();

    const[loading,setLoading]=useState(false);
    const[error,setError]=useState("");

    const[formData,setFromData]=useState({
        name:"",
        email:"",
        password:"",
        confirmPassword:""
    });

    const handleChange=(e)=>{
        setFromData({...formData,[e.target.name]:e.target.value});
    };

    const handleSubmit= async (e)=>{
        e.preventDefault();

        setError("")

        if(formData.password!==formData.confirmPassword){
            setError("Password does not match");
            return;
        }

        try{
            setLoading(true);

            const userData={
                name:formData.name,
                email:formData.email,
                password:formData.password
            };

            const response= await registerUser(userData);

            console.log("Registration successful:",response);

            alert("Registration successful");

            navigate("/");
        }catch(error){
            console.error("Registration error:",error);

            setError(
                error.response?.data?.message ||
                "Registration failed, please try again"
            );
        }finally {
            setLoading(false);
        }
    };

    return(
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">

            <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">

                <h1 className="text-3xl font-bold text-center text-slate-800">
                    Create Account
                </h1>

                <p className="text-center text-slate-500 mt-2 mb-8">
                    Start managing your expenses today
                </p>

                <form onSubmit={handleSubmit} className="space-y-5 flex items-center flex-col">

                    <div>
                        <label className="block text-sm font-medium mb-2 text-center">
                            Full Name
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your name"
                            required
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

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
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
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
                            placeholder="Create a password"
                            required
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2 text-center">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Confirm your password"
                            required
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {error &&(
                        <p className="text-red-500 text-sm">
                            {error}
                        </p>
                    )
                    }

                    <button
                        type="submit"
                        className="w-100 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                    >
                        {loading ? "Registering...": "Register"}
                    </button>

                </form>

                <p className="text-center text-sm text-slate-600 mt-6">
                    Already have an account?{" "}
                    <Link to="/" className="text-blue-600 font-semibold hover:underline">
                        Login
                    </Link>
                </p>

            </div>

        </div>
    );
}

export default Register;