
export function filterDataByService(serviceIds, data) {
    try {
        if (!Array.isArray(serviceIds) || !Array.isArray(data)) {
            console.log("Both service IDs and data must be arrays.");
        }

        // Filter the data based on the service array
        const filteredData = data?.filter((item) => {
            if (!item.service || !Array.isArray(item.service)) {
                console.warn(`Missing or invalid service field for data with _id: ${item._id}`);
                return false;
            }

            return item.service.some(service => serviceIds.includes(service._id));
        });

        if (filteredData.length === 0) {
            console.warn("No matching data found.");
        }

        return filteredData;
    } catch (error) {
        console.error("An error occurred:", error.message);
        return [];
    }
}