import { createContext, useState } from "react";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() =>
        localStorage.getItem("token")
    );

    const login = (userData) => {
        const userInfo = {
            id: userData.id,
            name: userData.name,
            email: userData.email
        };

        localStorage.setItem("token", userData.token);
        localStorage.setItem("user", JSON.stringify(userInfo));

        setToken(userData.token);
        setUser(userInfo);
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                logout,
                isAuthenticated: Boolean(token)
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}