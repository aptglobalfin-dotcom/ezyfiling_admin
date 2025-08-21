export function formatEmail(email) {
  // Split the email into username and domain
  const [username, domain] = email.split("@");

  // If email is invalid, return as is
  if (!username || !domain) {
    return email;
  }

  // Take the first two characters of the username
  const visiblePart = username.slice(0, 2);

  // Replace the rest of the username with asterisks
  const maskedPart = "*".repeat(username.length - 2);

  // Return the formatted email
  return `${visiblePart}${maskedPart}@${domain}`;
}