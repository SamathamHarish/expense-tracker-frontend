import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import {
    FiDollarSign,
    FiShoppingBag,
    FiCalendar,
    FiPieChart,
    FiPlus,
    FiArrowUpRight
} from "react-icons/fi";

import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/useAuth";

import {
    getExpenseSummary,
    getCategorySummary,
    getMonthlySummary,
    getRecentExpenses
} from "../services/expenseService";

// Currency formatter
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
};

// Date formatter
const formatDate = (date) => {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

// Generate the last six months for the chart
const getLastSixMonths = (monthlySummary) => {

    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
        const date = new Date(
            now.getFullYear(),
            now.getMonth() - 5 + index,
            1
        );

        const key = `${date.getFullYear()}-${String(
            date.getMonth() + 1
        ).padStart(2, "0")}`;

        return {
            key,
            month: date.toLocaleDateString("en-IN", {
                month: "short"
            }),
            amount: 0
        };
    });

    const summaryMap = new Map(
        monthlySummary.map((item) => [
            item.month,
            Number(item.totalAmount) || 0
        ])
    );

    return months.map((item) => ({
        ...item,
        amount: summaryMap.get(item.key) || 0
    }));
};

function Dashboard() {

    const { user } = useAuth();
    const navigate = useNavigate();

    const [dashboardData, setDashboardData] = useState({
        totalExpenses: 0,
        expenseCount: 0,
        monthlyExpenses: 0,
        topCategory: "N/A",
        monthlyData: [],
        recentExpenses: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchDashboardData = async () => {

            try {
                setLoading(true);
                setError("");

                const [
                    summary,
                    categorySummary,
                    monthlySummary,
                    recentPage
                ] = await Promise.all([
                    getExpenseSummary(),
                    getCategorySummary(),
                    getMonthlySummary(),
                    getRecentExpenses()
                ]);

                // Calculate top spending category
                const topCategory = categorySummary.reduce(
                    (highest, current) => {
                        return Number(current.totalAmount) >
                        Number(highest.totalAmount)
                            ? current
                            : highest;
                    },
                    { category: "N/A", totalAmount: 0 }
                );

                // Get current month in YYYY-MM format
                const now = new Date();

                const currentMonth =
                    `${now.getFullYear()}-${String(
                        now.getMonth() + 1
                    ).padStart(2, "0")}`;

                // Calculate current month's spending
                const currentMonthData = monthlySummary.find(
                    (item) => item.month === currentMonth
                );

                const recentExpenses = recentPage.content || [];

                setDashboardData({
                    totalExpenses: Number(summary.totalExpenses) || 0,
                    expenseCount: summary.expenseCount || 0,

                    monthlyExpenses:
                        Number(currentMonthData?.totalAmount) || 0,

                    topCategory: topCategory.category,

                    monthlyData: getLastSixMonths(monthlySummary),

                    recentExpenses
                });

            } catch (err) {

                console.error("Dashboard API error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard data. Please try again."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();

    }, []);

    const stats = [
        {
            title: "Total Expenses",
            amount: formatCurrency(dashboardData.totalExpenses),
            subtitle: "Overall spending",
            icon: <FiDollarSign />,
            color: "bg-blue-100 text-blue-600"
        },
        {
            title: "Transactions",
            amount: dashboardData.expenseCount,
            subtitle: "Total transactions",
            icon: <FiShoppingBag />,
            color: "bg-purple-100 text-purple-600"
        },
        {
            title: "This Month",
            amount: formatCurrency(dashboardData.monthlyExpenses),
            subtitle: "Monthly spending",
            icon: <FiCalendar />,
            color: "bg-green-100 text-green-600"
        },
        {
            title: "Top Category",
            amount: dashboardData.topCategory,
            subtitle: "Highest spending category",
            icon: <FiPieChart />,
            color: "bg-orange-100 text-orange-600"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-100 flex">

            <Sidebar />

            <main className="flex-1 min-w-0 p-5 md:p-8">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
                            Dashboard
                        </h1>

                        <p className="text-slate-500 mt-1">
                            Welcome back, {user?.name || "User"}!
                            Here's your financial overview.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/expenses")}
                        className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700 transition"
                    >

                        Expense History
                    </button>

                </div>

                {/* Error message */}
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 mb-6 flex items-center justify-between gap-3">

                        <p>{error}</p>

                        <button
                            onClick={() => window.location.reload()}
                            className="font-semibold underline shrink-0"
                        >
                            Retry
                        </button>

                    </div>
                )}

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

                    {stats.map((stat) => (

                        <div
                            key={stat.title}
                            className="bg-white rounded-xl p-5 shadow-sm border border-slate-200"
                        >

                            <div className="flex justify-between items-center">

                                <p className="text-sm text-slate-500 font-medium">
                                    {stat.title}
                                </p>

                                <div className={`p-3 rounded-lg ${stat.color}`}>
                                    {stat.icon}
                                </div>

                            </div>

                            <h2 className="text-2xl font-bold text-slate-800 mt-4">
                                {loading ? "Loading..." : stat.amount}
                            </h2>

                            <p className="text-xs text-slate-400 mt-2">
                                {stat.subtitle}
                            </p>

                        </div>

                    ))}

                </div>

                {/* Monthly Spending Chart */}
                <div className="bg-white rounded-xl p-5 md:p-6 shadow-sm border border-slate-200 mb-8">

                    <div className="flex items-center justify-between mb-6">

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Monthly Spending
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Your spending overview
                            </p>
                        </div>

                        <span className="text-sm bg-slate-100 text-slate-600 px-3 py-2 rounded-lg">
                            Last 6 Months
                        </span>

                    </div>

                    <div className="w-full h-72">

                        {loading ? (
                            <div className="h-full flex items-center justify-center text-slate-400">
                                Loading chart...
                            </div>
                        ) : dashboardData.monthlyData.every(
                            (item) => item.amount === 0
                        ) ? (
                            <div className="h-full flex items-center justify-center text-slate-400">
                                No monthly expense data available.
                            </div>
                        ) : (

                            <ResponsiveContainer width="100%" height="100%">

                                <BarChart data={dashboardData.monthlyData}>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tickFormatter={(value) =>
                                            `₹${value}`
                                        }
                                    />

                                    <Tooltip
                                        formatter={(value) => [
                                            formatCurrency(value),
                                            "Expenses"
                                        ]}
                                    />

                                    <Bar
                                        dataKey="amount"
                                        fill="#3B82F6"
                                        radius={[6, 6, 0, 0]}
                                        maxBarSize={45}
                                    />

                                </BarChart>

                            </ResponsiveContainer>

                        )}

                    </div>

                </div>

                {/* Recent Expenses */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200">

                    <div className="flex items-center justify-between p-5 md:p-6 border-b border-slate-100">

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Recent Expenses
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Your latest transactions
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/expenses")}
                            className="flex items-center gap-1 text-sm text-blue-600 font-semibold hover:text-blue-800"
                        >
                            View All
                            <FiArrowUpRight />
                        </button>

                    </div>

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">

                            <tr>
                                <th className="px-6 py-4">Description</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4 text-right">Amount</th>
                            </tr>

                            </thead>

                            <tbody className="divide-y divide-slate-100">

                            {loading ? (

                                <tr>
                                    <td
                                        colSpan="4"
                                        className="text-center py-8 text-slate-400"
                                    >
                                        Loading transactions...
                                    </td>
                                </tr>

                            ) : dashboardData.recentExpenses.length === 0 ? (

                                <tr>
                                    <td
                                        colSpan="4"
                                        className="text-center py-8 text-slate-400"
                                    >
                                        No expenses found. Start by adding an expense.
                                    </td>
                                </tr>

                            ) : (

                                dashboardData.recentExpenses.map((expense) => (

                                    <tr
                                        key={expense.id}
                                        className="hover:bg-slate-50"
                                    >

                                        <td className="px-6 py-4 font-medium text-slate-800 whitespace-nowrap">
                                            {expense.description}
                                        </td>

                                        <td className="px-6 py-4">
                                                <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-medium">
                                                    {expense.category}
                                                </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-slate-500 whitespace-nowrap">
                                            {formatDate(expense.expenseDate)}
                                        </td>

                                        <td className="px-6 py-4 text-right font-semibold text-slate-800 whitespace-nowrap">
                                            {formatCurrency(expense.amount)}
                                        </td>

                                    </tr>

                                ))

                            )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </main>

        </div>
    );
}

export default Dashboard;