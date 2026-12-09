import { NavLink, useNavigate } from "react-router-dom";
import {
    FiHome,
    FiCreditCard,
    FiBarChart2,
    FiLogOut
} from "react-icons/fi";

import { useAuth } from "../context/useAuth";

function Sidebar() {

    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/", { replace: true });
    };

    const navItems = [
        {
            name: "Dashboard",
            path: "/dashboard",
            icon: <FiHome />
        },
        {
            name: "Expenses",
            path: "/expenses",
            icon: <FiCreditCard />
        },
        {
            name: "Analytics",
            path: "/analytics",
            icon: <FiBarChart2 />
        }
    ];

    return (
        <aside className="w-16 md:w-64 min-h-screen bg-slate-900 text-white flex flex-col shrink-0">

            <div className="px-6 py-7">
                <h1 className="text-xl md:text-2xl font-bold text-center md:text-left">
                    <span className="md:hidden">ET</span>
                    <span className="hidden md:inline">
                        Expense<span className="text-blue-400">Tracker</span>
                    </span>
                </h1>
                <p className="text-slate-400 text-xs mt-1">
                    Manage your money better
                </p>
            </div>

            <nav className="flex-1 px-4 space-y-2 jsutify-content md:justify-start">

                <p className="text-xs text-slate-500 uppercase tracking-wider px-3 mb-4">
                    Menu
                </p>

                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                                isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800"
                            }`
                        }
                    >
                        {item.icon}
                        <span className="hidden md:inline font-medium text-sm">
                            {item.name}
                        </span>
                    </NavLink>
                ))}

            </nav>

            <div className="p-4 border-t border-slate-700">

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-slate-300 hover:bg-red-500/10 hover:text-red-400 transition"
                >
                    <FiLogOut />
                    <span className="text-sm font-medium">
                        Logout
                    </span>
                </button>

            </div>

        </aside>
    );
}

export default Sidebar;