  // Get initials if no avatar is available
 export const getInitials = (firstName = "", lastName = "") => {
    if (!lastName && firstName.includes(" ")) {
      // Split the firstName string into parts based on space
      const parts = firstName.split(" ")?.filter(Boolean); // Remove empty strings
      return `${parts[0][0]}${parts[1]?.[0] || ""}`.toUpperCase(); // Take initials from the parts
    }

    // Normal case with both firstName and lastName
    return `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase();
  };
