import React from "react";
import { Table as AntdTable, Select } from "antd";
import { Option } from "antd/es/mentions";
import { timeAggregation } from "../../Constants";
import Download from "../../assets/icons/downloadIcon.svg";
const Table = ({
  headers,
  data,
  setTimeAggregation,
  onDownload,
  exclude = [],
  SelectedtimeAggregation,
  rightAlignIndexes
}) => {
  const columns = headers?.map((header, index) => ({
    title: <div className="text-[#0a0a0b] text-sm font-normal">{header}</div>,
    dataIndex: index,
    key: index,
    align: rightAlignIndexes?.includes(index) ? 'right' : 'left',
    render: (text) => (
      <div className="text-[#898384] text-sm font-normal">{text}</div>
    ),
  }));

  const tableData = data?.map((row, rowIndex) => ({
    key: rowIndex,
    ...row.reduce((acc, cell, colIndex) => {
      acc[colIndex] = cell;
      return acc;
    }, {}),
  }));

  return (
    <div className="relative">
      <AntdTable
        columns={columns}
        dataSource={tableData}
        pagination={false}
        bordered={false}
        scroll={{ x: "max-content" }}
        fullWidth={true}
        className=" rounded-lg border px-4"
      />
      <div className="absolute -top-14 right-5 flex justify-center gap-4 items-center">
        <Select
          value={SelectedtimeAggregation}
          className="min-w-52"
          defaultValue="daily"
          onChange={setTimeAggregation}
        >
          {timeAggregation
            ?.filter((data) => !exclude.includes(data.value))
            ?.map((data) => (
              <Option key={data.value} value={data.value}>
                {data.label}
              </Option>
            ))}
        </Select>
        {onDownload && (
          <button
            onClick={onDownload}
            className="flex hover:bg-gray-100 border-[1.5px] rounded-md justify-center items-center py-1 px-3 gap-2"
          >
            <img src={Download} alt="" />
            Download
          </button>
        )}
      </div>
    </div>
  );
};

export default Table;
