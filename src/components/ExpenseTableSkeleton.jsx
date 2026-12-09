function ExpenseTableSkeleton() {
    return (
        <>
            {[1, 2, 3, 4, 5].map((item) => (
                <tr key={item} className="animate-pulse">
                    <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-20"></div>
                    </td>

                    <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </td>

                    <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-32"></div>
                    </td>

                    <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-20"></div>
                    </td>

                    <td className="px-6 py-4">
                        <div className="h-4 bg-gray-200 rounded w-16"></div>
                    </td>
                </tr>
            ))}
        </>
    );
}

export default ExpenseTableSkeleton;