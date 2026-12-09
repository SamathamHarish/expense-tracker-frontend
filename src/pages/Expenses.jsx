import {useEffect, useState} from "react";
import {getExpenses,addExpense,updateExpense,deleteExpense} from "../services/expenseService.js";
import { toast } from "react-toastify";
import ExpenseTableSkeleton from "../components/ExpenseTableSkeleton";

function Expenses(){
    const [expenses,setExpenses]=useState([]);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    const [currentPage,setCurrentPage]=useState(0);
    const [totalPages,setTotalPages]=useState(0);
    const[totalElements,setTotalElements]=useState(0);
    const [category,setCategory]=useState("");
    const [expenseDate,setExpenseDate]=useState("");
    const [showAddModal,setShowAddModal]=useState(false);
    const [amount, setAmount] = useState("");
    const [categoryInput, setCategoryInput] = useState("");
    const [description, setDescription] = useState("");
    const [expenseDateInput, setExpenseDateInput] = useState("");
    const [isSubmitting,setIsSubmitting]=useState(false);
    const [editingExpense,setEditingExpense]=useState(null);
    const [deletingExpense,setDeletingExpense]=useState(null);

    const pageSize=10;

    const handleAddExpense = async (e) => {
        e.preventDefault();

        // Keep your existing validation here

        const expenseData = {
            amount: Number(amount),
            category: categoryInput.trim(),
            description: description.trim(),
            expenseDate: expenseDateInput
        };

        console.log("Sending expense data:", expenseData);

        try {
            setIsSubmitting(true);

            if (editingExpense) {
                // Update existing expense
                await updateExpense(editingExpense.id, expenseData);
            } else {
                // Create new expense
                await addExpense(expenseData);
            }

            setShowAddModal(false);
            setEditingExpense(null);

            setAmount("");
            setCategoryInput("");
            setDescription("");
            setExpenseDateInput("");

            await fetchExpenses();

            toast.success(
                editingExpense
                    ? "Expense updated successfully!"
                    : "Expense added successfully!"
            );

        } catch (error) {
            console.error("Error saving expense:", error);
            toast.error(
                error.response?.data?.message || "Failed to save expense"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteExpense = async () => {
        if (!deletingExpense) return;

        try {
            await deleteExpense(deletingExpense.id);

            setDeletingExpense(null);

            await fetchExpenses();

            toast.success("Expense deleted successfully!");

        } catch (error) {
            console.error("Error deleting expense:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to delete expense"
            );
        }
    };

    const fetchExpenses =  async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getExpenses(currentPage,pageSize,{category,expenseDate});

            setExpenses(response.content);
            setTotalPages(response.totalPages);
            setTotalElements(response.totalElements);

        } catch (e) {
            console.error(e);
            setError(e.response?.data?.message || "Failed to fetch expenses");

        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(amount);
    };

    useEffect(()=>{
        fetchExpenses();
    },[currentPage,category,expenseDate]);

    return(
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <h1 className=" text-2xl font-bold text-gray-700 mb-6">Expenses</h1>
                <button onClick={()=>setShowAddModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                    + Add Expense
                </button>
                <div className="flex flex-col sm:flex-row gap-3">
                <input type="text" value={category} onChange={(e)=>{
                    setCategory(e.target.value);
                    setCurrentPage(0);
                }} placeholder="Enter Category" className="border rounded-lg px-3 py-2"/>
                    <input type="date" value={expenseDate} onChange={(e)=>{
                        setExpenseDate(e.target.value);
                        setCurrentPage(0);
                    }} placeholder="Select date" className="border rounded-lg px-3 py-2"/>
                    <button
                        onClick={() => {
                            setCategory("");
                            setExpenseDate("");
                            setCurrentPage(0);
                        }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                    >
                        Clear Filters
                    </button>
                </div>
            </div>

            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">

                    <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-6">

                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-800">
                                Add New Expense
                            </h2>

                            <button
                                onClick={() => setShowAddModal(false)}
                                className="text-gray-500 hover:text-gray-800 text-xl"
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleAddExpense} className="space-y-4">

                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Amount
                                </label>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e)=>{
                                        setAmount(e.target.value)
                                    }}
                                    placeholder="Enter amount"
                                    className="w-full border rounded-lg px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Category
                                </label>
                                <input
                                    type="text"
                                    value={categoryInput}
                                    onChange={(e)=>{
                                        setCategoryInput(e.target.value)
                                    }}
                                    placeholder="Enter category"
                                    className="w-full border rounded-lg px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Description
                                </label>
                                <input
                                    type="text"
                                    value={description}
                                    onChange={(e)=>{
                                        setDescription(e.target.value)
                                    }}
                                    placeholder="Enter description"
                                    className="w-full border rounded-lg px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Expense Date
                                </label>
                                <input
                                    type="date"
                                    value={expenseDateInput}
                                    onChange={(e)=>{
                                        setExpenseDateInput(e.target.value)
                                    }}
                                    className="w-full border rounded-lg px-3 py-2"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? "Adding..." : "Add Expense"}
                                </button>
                            </div>

                        </form>

                        <div className="flex justify-end mt-6">
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                            >
                                Close
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {loading && <p>Loading expenses....</p>}
            {error && <p>{error}</p>}
            {!loading && !error && expenses.length===0 && (
                <p>No Expenses Found</p>
            )}

            {!loading && !error && expenses.length > 0 &&(
                <div className="bg-white rounded-xl shadow-sm p-6">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-100 text-gray-600">
                    <tr>
                        <th className="px-4 py-3 text-sm font-semibold">Description</th>
                        <th className="px-4 py-3 text-sm font-semibold">Category</th>
                        <th className="px-4 py-3 text-sm font-semibold">Amount</th>
                        <th className="px-4 py-3 text-sm font-semibold">Expense Date</th>
                        <th className="px-4 py-3 text-sm font-semibold">Actions</th>
                    </tr>
                    </thead>

                    <tbody>
                    {loading ? (
                        <ExpenseTableSkeleton />
                    ) : expenses.length > 0 ? (
                        expenses.map((expense) => (
                            <tr
                                key={expense.id}
                                className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                            >
                                <td className="px-4 py-3 text-sm text-gray-700">
                                    {expense.description}
                                </td>

                                <td className="px-4 py-3 text-sm text-gray-700">
                                    {expense.category}
                                </td>

                                <td className="px-4 py-3 text-sm text-gray-700">
                                    {formatCurrency(expense.amount)}
                                </td>

                                <td className="px-4 py-3 text-sm text-gray-700">
                                    {expense.expenseDate}
                                </td>

                                <td className="px-4 py-3">
                                    <button
                                        onClick={() => {
                                            setEditingExpense(expense);
                                            setAmount(expense.amount);
                                            setCategoryInput(expense.category);
                                            setDescription(expense.description);
                                            setExpenseDateInput(expense.expenseDate);
                                            setShowAddModal(true);
                                        }}
                                        className="text-blue-600 hover:text-blue-800"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => setDeletingExpense(expense)}
                                        className="text-red-600 hover:text-red-800 ml-3"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="5" className="text-center py-8">
                                No expenses found.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>

                    <div className="flex items-center justify-between mt-6">
                        <p className="text-sm text-gray-600">Total Expenses : {totalElements}</p>

                        <div className="flex items-center gap-3">
                            <button onClick={()=>setCurrentPage(currentPage-1)} disabled={currentPage===0}
                            className="px-4 py-2 border rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100">
                                Previous
                            </button>

                            <span>
                                page {currentPage+1} of {totalPages}
                            </span>

                            <button onClick={()=>setCurrentPage(currentPage+1)} disabled={currentPage>=totalPages-1}
                            className="px-4 py-2 border rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-100">
                                Next
                            </button>
                        </div>
                    </div>

                </div>
            )}
            {deletingExpense && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white w-full max-w-md rounded-xl shadow-lg p-6">

                        <h2 className="text-xl font-semibold mb-3">
                            Delete Expense?
                        </h2>

                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete this expense?
                            This action cannot be undone.
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setDeletingExpense(null)}
                                className="px-4 py-2 rounded-lg border"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleDeleteExpense}
                                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>

    );
}

export default Expenses