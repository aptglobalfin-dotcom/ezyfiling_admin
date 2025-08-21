import React from "react";
import { Flex, Spin } from "antd";

const LoadingSpinner = () => {
  return (
    <div className="flex justify-center w-screen fixed top-0 left-0 items-center h-screen">
      <Flex align="center" gap="middle">
        <Spin size="large" />
      </Flex>
    </div>
  );
};

export default LoadingSpinner;
