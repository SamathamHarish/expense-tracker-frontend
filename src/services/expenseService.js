import api from "./api";

// Get total expenses and transaction count
export const getExpenseSummary = async () => {
    const response = await api.get("/expenses/summary");
    return response.data;
};

// Get category-wise spending
export const getCategorySummary = async () => {
    const response = await api.get("/expenses/summary/category");
    return response.data;
};

// Get monthly spending
export const getMonthlySummary = async () => {
    const response = await api.get("/expenses/summary/month");
    return response.data;
};

// Get recent expenses
export const getRecentExpenses = async () => {
    const response = await api.get("/expenses/me", {
        params: {
            page: 0,
            size: 5,
            sort: "expenseDate,desc"
        }
    });

    return response.data;
};

export const getExpenses=async(page=0,size=10,filters={})=>{
    const params={
        page,
        size,
        sort:"expenseDate,desc"
    };
    if(filters.category){
        params.category=filters.category;
    }
    if(filters.expenseDate){
        params.expenseDate=filters.expenseDate;
    }
    const response=await api.get("/expenses/me",{params});
    return response.data;
};

export const addExpense=async(expenseDate)=>{
        const response=await api.post("/expenses",expenseDate);
        return response.data;
};

export const updateExpense = async (id, expenseData) => {
    const response = await api.put(`/expenses/${id}`, expenseData);
    return response.data;
};

export const deleteExpense = async (id) => {
    const response = await api.delete(`/expenses/${id}`);
    return response.data;
};