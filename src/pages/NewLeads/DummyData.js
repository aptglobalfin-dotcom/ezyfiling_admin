const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const getRandomDate = () => {
  const start = new Date();
  const end = new Date();
  end.setFullYear(start.getFullYear() + 1);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const getRandomPhoneNumber = () => `9${Math.floor(Math.random() * 1000000000)}`;

const serviceNames = ["GST", "Tax Filling", "ROC Filing", "FEMA"];
const businessNames = ["Goldenflitch Studio", "Techies Hub", "Alpha Technologies", "Omega Corporation"];
const statuses = ["open", "contacting", "connected", "converted", "lost", "future reference"];
const owners = ["Abhishek Yadav", "Rahul Yadav", "Simran Kaur", "Arvind Kumar"];

const cities = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli",
  "Daman and Diu", "Lakshadweep", "Delhi", "Puducherry"
];

const comments = [
  "Initial contact made, awaiting response.",
  "Followed up on the email, no response yet.",
  "The lead was engaged successfully.",
  "The client seems interested in proceeding further.",
  "Converted to a paying customer, closing the deal soon.",
  "Lead seems unresponsive after multiple attempts.",
  "Lead was not interested after the consultation.",
  "Not a good fit for our services, will follow up later."
];

const getRandomContact = () => ({
  email: `user${Math.floor(Math.random() * 1000)}@gmail.com`,
  mobileNumber: getRandomPhoneNumber(),
  city: getRandomItem(cities),
  enquiryId: Math.floor(Math.random() * 1000000),
});

const getRandomLeadSummary = (status, owner) => ({
  leadAdded: new Date().toLocaleDateString(),
  leadStatus: status,
  lastUpdated: new Date().toLocaleDateString(),
  contactedOwner: owner,
});

const getRandomTransition = (status) => {
  // Define transition flow hierarchy
  const transitionFlow = ["open", "contacting", "connected", "converted", "lost", "future reference"];
  
  // Random transitions with multiple handlers
  const transitions = [];
  let currentStatusIndex = transitionFlow.indexOf(status);
  
  while (currentStatusIndex < transitionFlow.length) {
    const currentStatus = transitionFlow[currentStatusIndex];
    const handlers = [
      {
        name: getRandomItem(owners),
        profilePic: `https://randomuser.me/api/portraits/men/${Math.floor(Math.random() * 100)}.jpg`,
        day: new Date().getDate(),
        year: new Date().getFullYear(),
        date: new Date().toLocaleDateString(),
        transitionFrom: currentStatus,
        transitionTo: transitionFlow[currentStatusIndex + 1] || currentStatus,
        comment: getRandomItem(comments),  // Random comment added
      },
    ];
    transitions.push(...handlers);
    currentStatusIndex++;
  }

  return transitions;
};

const DummyData = Array.from({ length: 97 })?.map((_, index) => {
  const status = getRandomItem(statuses);
  const transition = getRandomTransition(status);

  return {
    key: index,
    serviceId: Math.floor(Math.random() * 1000000), // Random 6-digit service ID
    serviceName: getRandomItem(serviceNames),
    userName: `User ${index + 1}`, // Generating user name dynamically
    assignedConsultant: getRandomItem(owners),
    serviceStartDate: getRandomDate().toLocaleDateString(),
    serviceEndDate: getRandomDate().toLocaleDateString(),
    mobileNumber: getRandomPhoneNumber(),
    email: `user${index + 1}@gmail.com`,
    businessName: getRandomItem(businessNames),
    status: status,
    reason: "Lorem ipsum dolor sit amet consectetur. Pellentesque massa aliquam leo eu mi pharetra vivamus.",
    
    // New Added Fields:
    transition,  // Multiple transitions with handlers and comments
    contact: getRandomContact(),  // Contact Information
    leadSummary: getRandomLeadSummary(status, getRandomItem(owners)),  // Lead Summary
  };
});
export default DummyData;
