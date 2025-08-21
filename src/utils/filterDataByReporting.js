export function getCompleteMatchData(reportingTeam, reportingManager, data) {
    const result = [];

    // Check for reportingTeam matches
    const teamMatches = data?.filter((item) => reportingTeam.includes(item._id)) || []

    // Check for reportingManager matches
    const managerMatch = data?.find((item) => item._id === reportingManager);

    // Combine the results if both exist
    if (teamMatches?.length > 0 && managerMatch) {
        result.push(...teamMatches, managerMatch);
    } else if (teamMatches.length > 0) {
        // If only team matches exist
        result.push(...teamMatches);
    } else if (managerMatch) {
        // If only manager match exists
        result.push(managerMatch);
    }

    return result;
}


