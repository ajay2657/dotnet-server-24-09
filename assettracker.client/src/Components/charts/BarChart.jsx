import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const BarChart = ({ data, title, height = 200 }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#00bcd4',
        bodyColor: 'white',
        borderColor: '#334155',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: '#334155'
        },
        ticks: {
          color: 'white'
        }
      },
      x: {
        grid: {
          color: '#334155'
        },
        ticks: {
          color: 'white'
        }
      }
    }
  };

  return (
    <div style={{ height: height }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default BarChart;
