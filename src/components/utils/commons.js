export const formatString = (str) => {
    return str
      ?.replace(/_/g, ' ')        // Replace underscores with spaces
      ?.toUpperCase();            // Convert the entire string to uppercase
  };

  export const formatDates=(dateValue)=>{
    const date=new Date(dateValue);
    const formattedDate = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return formattedDate;
  };


export const calculateDaysDifference = (targetDateString) => {
  const currentDate = new Date();
  const targetDate = new Date(targetDateString);
  const diffInMilliseconds = targetDate.setHours(0, 0, 0, 0) - currentDate.setHours(0, 0, 0, 0);
  const diffInDays = diffInMilliseconds / (1000 * 60 * 60 * 24);

  return diffInDays === 0 ? "Today" : `${Math.abs(diffInDays)} days ago`;
};

  