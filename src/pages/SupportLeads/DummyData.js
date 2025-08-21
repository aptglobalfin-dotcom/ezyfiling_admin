function generateRandomUserDataArray(count = 50) {
    const queryTypes = ["Log In", "Service", "Payment", "Technical Issue"];
    const names = ["Rahul Sharma", "Vansh Pandey", "Neha Gupta", "Arjun Mehta"];
    const resolvers = ["Virat Khana", "Amrit Sunari", "Nikita Das", "Raj Singh"];
    const consultants = ["Consultant A", "Consultant B", "Consultant C", "Consultant D"];
    const customerIds = ["BL1234", "EZ5678", "MX9101", "QP3456"];
    const phoneNumbers = ["+91 8161010101", "+91 9823456789", "+91 7001234567", "+91 9876543210"];
    const descriptions = [
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
        "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
        "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi.",
        "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore."
    ];
    const images = ["image1.jpg", "image2.jpg", "image3.jpg", "image4.jpg"];
    const leadTypes = ["new", "open", "closed"];
    const currentDate = new Date();

    // Generate an array of objects
    return Array.from({ length: count }, (_, index) => ({
        ticketId: `TID${1000 + index}`,
        queryType: queryTypes[Math.floor(Math.random() * queryTypes.length)],
        raisedBy: names[Math.floor(Math.random() * names.length)],
        resolvedBy: resolvers[Math.floor(Math.random() * resolvers.length)],
        raisedDate: currentDate.toDateString(),
        leadType: leadTypes[Math.floor(Math.random() * leadTypes.length)],
        customerName: names[Math.floor(Math.random() * names.length)],
        customerId: customerIds[Math.floor(Math.random() * customerIds.length)],
        mobileNumber: phoneNumbers[Math.floor(Math.random() * phoneNumbers.length)],
        description: descriptions[Math.floor(Math.random() * descriptions.length)],
        uploadedImages: images?.map(img => `https://example.com/images/${img}`),
        feedback: "",
        assignedConsultant: consultants[Math.floor(Math.random() * consultants.length)]
    }));
}

export default generateRandomUserDataArray();
