import React, { useEffect, useState } from "react";
import { Modal, Button } from "antd";
import { CONSTANTS } from "../../../Constants";

const UpdateStatusCard = ({
  isVisible,
  onClose,
  fromStatus,
  // onChange,
  commments,
  leadData,
  onClick,
  comment,
  statuses = [],
}) => {
  const [toStatus, setToStatus] = useState();

  useEffect(() => {
    const filteredStatusOptions = statuses?.filter(
      (status) => status !== fromStatus
    );
    setToStatus(filteredStatusOptions[0] || "");
  }, [fromStatus]);


  return (
    <Modal
      title={`Update Status (${leadData?.leadNo})`}
      open={isVisible}
      onCancel={onClose}
      footer={null}
      centered
    >
      <div className="mb-4">
        <span className="mr-2">From:</span>
        <select
          disabled={true}
          value={fromStatus}
          defaultValue={fromStatus}
          className="border rounded-md px-2 py-1 mr-4 focus:outline-none"
        >
          <option value={fromStatus}>{CONSTANTS[fromStatus]}</option>
        </select>
        ➝
        <select
          value={toStatus}
          onChange={(e) => {
            setToStatus(e.target.value);
            // onChange(e.target.value);
          }}
          className="border rounded-md px-2 py-1 ml-4 focus:outline-none"
        >
          {statuses
            ?.filter((status) => status !== fromStatus)
            ?.map((status) => (
              <option key={status} value={status}>
                {CONSTANTS[status] || status}
              </option>
            ))}
        </select>
      </div>
      <div>
        <label className="block font-semibold mb-2">
          Comment<span className="text-red-500">*</span>
        </label>
        <textarea
          value={comment}
          onChange={(e) => commments(e.target.value)}
          rows="3"
          placeholder="Enter your comment"
          className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>
      <div className="grid grid-cols-2 gap-4 mt-6">
        <Button
          onClick={onClose}
          className="w-full border border-gray-300 text-gray-600 py-2"
        >
          No, Go Back
        </Button>
        <Button
          onClick={() => onClick(toStatus)}
          type="primary"
          className="w-full bg-green-500 border-green-500 text-white hover:bg-green-600 py-2"
        >
          Update
        </Button>
      </div>
    </Modal>
  );
};

export default UpdateStatusCard;
