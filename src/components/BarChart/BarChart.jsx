import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Select } from "antd";
import { Option } from "antd/es/mentions";
import { timeAggregation } from "../../Constants";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const BarChart = ({ labels, dataValues, colors, setTimeAggregation }) => {
  const darkenColor = (color, percentage) => {
    const f = parseInt(color.slice(1), 16); // Convert hex to integer
    const t = percentage < 0 ? 0 : 255; // Target value
    const p = percentage < 0 ? percentage * -1 : percentage; // Convert percentage to positive
    const R = f >> 16;
    const G = (f >> 8) & 0x00ff;
    const B = f & 0x0000ff;
    const newColor = `#${(
      0x1000000 +
      (Math.round((t - R) * p) + R) * 0x10000 +
      (Math.round((t - G) * p) + G) * 0x100 +
      (Math.round((t - B) * p) + B)
    )
      .toString(16)
      .slice(1)}`;
    return newColor;
  };

  // Generate border colors by darkening the background colors
  const borderColors = colors?.map((color) => darkenColor(color, -0.2));

  const data = {
    labels: labels,
    datasets: [
      {
        label: "Designation",
        data: dataValues,
        backgroundColor: colors,
        borderColor: borderColors, // Use the same color for the border
        borderWidth: {
          top: 2,
        },
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // Allow chart to fill the container
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        grid: {
          display: false, // Remove grid lines on the x-axis
        },
        barPercentage: 1.0, // Make bars occupy full width of category
        categoryPercentage: 1.0, // Adjust bar spacing
      },
      y: {
        grid: {
          display: false, // Remove grid lines on the y-axis
        },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="relative" style={{ width: "100%", height: "400px" }}>
      <Bar data={data} options={options} />
      <Select
        onChange={(e) => {
          // setTimeAggregation(e);
        }}
        className="min-w-52 absolute -top-16 right-5"
      >
        {timeAggregation?.map((data) => (
          <Option key={data.value}>{data.label}</Option>
        ))}
      </Select>
    </div>
  );
};

export default BarChart;
