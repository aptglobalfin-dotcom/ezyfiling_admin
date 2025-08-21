import dayjs from 'dayjs';
import React from 'react';
import { CONSTANTS } from '../../../Constants';


 const getColorForStatus = (status) => {
    switch (status?.toUpperCase()) {
      case "OPEN":
        return "#007BFF"; // Blue
      case "CONNECTED":
        return "#43C66F"; // Light Green
      case "REJECTED":
        return "#20C997"; // Teal Green
      case "FUTURE_REFERENCE":
        return "#6F42C1"; // Purple
      default:
        return "#FFE4C4"; // Bisque for unknown statuses
    }
  };
  

export default function LeadSummary({leadSummary }) {

    return (
        <div className="border border-gray-200 rounded-lg p-6 max-w-lg bg-white">
            <h3 className="text-lg font-semibold mb-6">Lead Summary</h3>

            <div className="flex items-center justify-between mb-4">
                <span className="text-gray-600">Lead Added</span>
                <span className="font-medium">{dayjs(leadSummary?.createdAt).format("DD/MM/YYYY") || "N/A"}</span>
            </div>

            <div className="flex items-center justify-between mb-4">
                <span className="text-gray-600">Lead Status</span>
                <span 
                    className="font-medium"
                    style={{
                        border: `1px solid ${getColorForStatus(leadSummary?.status)}`,
                        backgroundColor: getColorForStatus(leadSummary?.status)+"20",
                        padding: '0.25rem 0.5rem',
                        borderRadius: '0.375rem',
                    }}
                >
                    {CONSTANTS[leadSummary?.status] || "N/A"}
                </span>
            </div>

            <div className="flex items-center justify-between mb-4">
                <span className="text-gray-600">Last Updated</span>
                <span className="font-medium">{dayjs(leadSummary?.updatedAt).format("DD/MM/YYYY")}</span>
            </div>

            <div className="flex items-center justify-between">
                <span className="text-gray-600">Contacted Owner</span>
                <span className="font-medium">{leadSummary?.assignedTo?.name}</span>
            </div>
        </div>
    );
}
