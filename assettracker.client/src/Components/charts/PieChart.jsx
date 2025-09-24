import React from 'react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const PieChart = ({ data, title, height = 200 }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'white',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#00bcd4',
        bodyColor: 'white',
        borderColor: '#334155',
        borderWidth: 1
      }
    }
  };

  return (
    <div style={{ height: height }}>
      <Pie data={data} options={options} />
    </div>
  );
};

export default PieChart;
