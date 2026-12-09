import axios from "axios";

const api=axios.create({
    baseURL:import.meta.env.VITE_API_BASE_URL,
        headers:{
        "content-type":"application/json"
    }
});

api.interceptors.request.use((config)=>{
    const isAuthRequest= config.url?.includes("/users/login") || config.url?.includes("/users/register");
    const token=localStorage.getItem("token");

    if(token && !isAuthRequest){
        config.headers.Authorization=`Bearer ${token}`;
    }
    return config;
    },
    (error)=>Promise.reject(error)
);

export default api;