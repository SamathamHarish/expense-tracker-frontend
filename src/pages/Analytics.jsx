
import { useEffect, useState } from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

import {
    getExpenseSummary,
    getCategorySummary,
    getMonthlySummary
} from "../services/expenseService";

const COLORS = [
    "#6366f1",
    "#14b8a6",
    "#f59e0b",
    "#ec4899",
    "#8b5cf6",
    "#06b6d4",
    "#f97316",
    "#64748b"
];

const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(value || 0);
};

const formatMonth = (month) => {
    const [year, monthNumber] = month.split("-");
    const date = new Date(Number(year), Number(monthNumber) - 1);

    return date.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric"
    });
};

function Analytics() {
    const [summary, setSummary] = useState(null);
    const [categoryData, setCategoryData] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                setLoading(true);
                setError("");

                const [summaryResponse, categoryResponse, monthlyResponse] =
                    await Promise.all([
                        getExpenseSummary(),
                        getCategorySummary(),
                        getMonthlySummary()
                    ]);

                setSummary(summaryResponse);

                // Combine categories that differ only by capitalization.
                const normalizedCategories = categoryResponse.reduce(
                    (result, item) => {
                        const key = item.category.trim().toLowerCase();

                        if (!key) return result;

                        if (!result[key]) {
                            result[key] = {
                                category:
                                    key.charAt(0).toUpperCase() + key.slice(1),
                                totalAmount: 0
                            };
                        }

                        result[key].totalAmount += Number(item.totalAmount);

                        return result;
                    },
                    {}
                );

                const formattedCategories = Object.values(
                    normalizedCategories
                ).sort((a, b) => b.totalAmount - a.totalAmount);

                setCategoryData(formattedCategories);

                const formattedMonths = monthlyResponse
                    .map((item) => ({
                        month: item.month,
                        monthLabel: formatMonth(item.month),
                        totalAmount: Number(item.totalAmount)
                    }))
                    .sort((a, b) => a.month.localeCompare(b.month));

                setMonthlyData(formattedMonths);

            } catch (err) {
                console.error("Analytics loading error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load analytics. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    const averageExpense =
        summary && summary.expenseCount > 0
            ? summary.totalExpenses / summary.expenseCount
            : 0;

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-6">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">
                    Analytics
                </h1>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-28 rounded-xl bg-gray-200 animate-pulse"
                        />
                    ))}
                </div>
                <p className="mt-6 text-gray-500">
                    Loading your analytics...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 p-6">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    Analytics
                </h1>
                <div className="rounded-lg bg-red-50 text-red-700 p-4">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6">
            {/* Page heading */}
            <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                    Analytics
                </h1>
                <p className="text-gray-500 mt-1">
                    Understand your spending patterns and expenses.
                </p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <p className="text-sm text-gray-500">
                        Total Expenses
                    </p>
                    <h2 className="text-2xl font-bold text-gray-800 mt-2">
                        {formatCurrency(summary?.totalExpenses)}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">
                        Overall spending
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <p className="text-sm text-gray-500">
                        Number of Expenses
                    </p>
                    <h2 className="text-2xl font-bold text-gray-800 mt-2">
                        {summary?.expenseCount ?? 0}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">
                        Total recorded transactions
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <p className="text-sm text-gray-500">
                        Average Expense
                    </p>
                    <h2 className="text-2xl font-bold text-gray-800 mt-2">
                        {formatCurrency(averageExpense)}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">
                        Average per transaction
                    </p>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* Monthly spending chart */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <h2 className="text-lg font-semibold text-gray-800 mb-1">
                        Monthly Spending
                    </h2>
                    <p className="text-sm text-gray-500 mb-5">
                        Your expenses month by month
                    </p>

                    {monthlyData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={320}>
                            <BarChart
                                data={monthlyData}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: 10,
                                    bottom: 10
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="monthLabel"
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis
                                    tickFormatter={(value) =>
                                        `₹${(value / 1000).toFixed(0)}k`
                                    }
                                    tick={{ fontSize: 12 }}
                                    width={65}
                                />
                                <Tooltip
                                    formatter={(value) => [
                                        formatCurrency(value),
                                        "Expenses"
                                    ]}
                                />
                                <Bar
                                    dataKey="totalAmount"
                                    name="Expenses"
                                    fill="#6366f1"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-center text-gray-500 py-20">
                            No monthly data available.
                        </p>
                    )}
                </div>

                {/* Category pie chart */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                    <h2 className="text-lg font-semibold text-gray-800 mb-1">
                        Category-wise Spending
                    </h2>
                    <p className="text-sm text-gray-500 mb-5">
                        How your expenses are distributed
                    </p>

                    {categoryData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={320}>
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    dataKey="totalAmount"
                                    nameKey="category"
                                    cx="50%"
                                    cy="45%"
                                    outerRadius={105}
                                    innerRadius={55}
                                    paddingAngle={3}
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell
                                            key={entry.category}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip
                                    formatter={(value) =>
                                        formatCurrency(value)
                                    }
                                />

                                <Legend
                                    verticalAlign="bottom"
                                    height={36}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-center text-gray-500 py-20">
                            No category data available.
                        </p>
                    )}
                </div>
            </div>

            {/* Category breakdown */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mt-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-5">
                    Category Breakdown
                </h2>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                        <tr className="border-b border-gray-200 text-sm text-gray-500">
                            <th className="py-3 px-3">Category</th>
                            <th className="py-3 px-3">Amount</th>
                            <th className="py-3 px-3">Percentage</th>
                        </tr>
                        </thead>

                        <tbody>
                        {categoryData.map((item) => {
                            const percentage =
                                summary?.totalExpenses > 0
                                    ? (item.totalAmount /
                                    summary.totalExpenses) * 100
                                    : 0;

                            return (
                                <tr
                                    key={item.category}
                                    className="border-b border-gray-100"
                                >
                                    <td className="py-4 px-3 capitalize text-gray-700">
                                        {item.category}
                                    </td>

                                    <td className="py-4 px-3 font-medium text-gray-800">
                                        {formatCurrency(item.totalAmount)}
                                    </td>

                                    <td className="py-4 px-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-24 md:w-32 bg-gray-100 rounded-full h-2">
                                                <div
                                                    className="h-2 rounded-full"
                                                    style={{
                                                        width: `${Math.min(percentage, 100)}%`,
                                                        backgroundColor:
                                                            COLORS[
                                                            categoryData.indexOf(item) %
                                                            COLORS.length
                                                                ]
                                                    }}
                                                />
                                            </div>

                                            <span className="text-sm text-gray-600">
                                                    {percentage.toFixed(1)}%
                                                </span>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Analytics;
