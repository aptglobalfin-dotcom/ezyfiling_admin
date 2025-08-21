export function formatString(inputString) {
  if (typeof inputString !== "string") {
    return ""; // Return an empty string or handle it as needed
  }

  return inputString
    ?.replace(/_/g, " ") // Replace underscores with spaces
    ?.split(" ") // Split the string into an array of words
    ?.map(word => word.charAt(0).toUpperCase() + word.slice(1)) // Capitalize each word
    ?.join(" "); // Join the words back into a single string
}
