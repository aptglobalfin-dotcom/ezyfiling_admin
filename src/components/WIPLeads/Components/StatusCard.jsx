import React, { useState, useEffect } from "react";
import { Modal, Button, message } from "antd";
import { useDispatch } from "react-redux";
import { statusChange } from "../../../redux/LeadsSlice/LeadsSlice";
import { CONSTANTS } from "../../../Constants";

const statusOptions = ["FIRST_REVIEW", "ON_GOING", "IN_REVIEW", "CLOSED"];

const UpdateStatusCard = ({
  isVisible,
  onClose,
  leadData,
  fromStatus = "NEW",
  leadId,
  status = "default",
  refetch,
}) => {
  const dispatch = useDispatch();
  const [comment, setComment] = useState("");
  const [toStatus, setToStatus] = useState("");

  // Filter status options when `fromStatus` changes
  useEffect(() => {
    const filteredStatusOptions = statusOptions?.filter(
      (status) => status !== fromStatus
    );
    setToStatus(filteredStatusOptions[0] || "");
  }, [fromStatus]);

  const handleUpdate = async () => {
    if (!toStatus || !comment.trim()) {
      return message.warning("Please fill in all required fields.");
    }
    const res = await dispatch(
      statusChange({ leadId, toStatus, comment, status, leadType: "WIP_LEAD" })
    );

    if(res?.payload?.success && refetch){
      refetch()
    }

    message.success("Status updated successfully.");
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setComment("");
    setToStatus(
      statusOptions?.filter((status) => status !== fromStatus)[0] || ""
    );
  };


  return (
    <Modal
      title={`Update Status (${leadData?.leadNo})`}
      open={isVisible}
      onCancel={() => {
        handleReset();
        onClose();
      }}
      footer={null}
      centered
    >
      <div className="mb-4">
        <span className="mr-2">From:</span>
        <select
          disabled
          value={fromStatus}
          className={`border rounded-md px-2 py-1 mr-4 focus:outline-none `}
        >
          <option value={fromStatus}>
            {CONSTANTS[fromStatus] || fromStatus}
          </option>
        </select>
        ➝
        <select
          value={toStatus}
          onChange={(e) => setToStatus(e.target.value)}
          className={`border rounded-md px-2 py-1 ml-4 focus:outline-none`}
        >
          {statusOptions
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
          rows="3"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Enter your comment"
          className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>
      <div className="grid grid-cols-2 gap-4 mt-6">
        <Button type="default" onClick={onClose} className="w-full">
          No, Go Back
        </Button>
        <Button
          type="primary"
          onClick={() => {
            handleUpdate();
          }}
          className={`w-full}`}
        >
          Update
        </Button>
      </div>
    </Modal>
  );
};

export default UpdateStatusCard;
