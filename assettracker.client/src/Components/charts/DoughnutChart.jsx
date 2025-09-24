import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const DoughnutChart = ({ data, title, height = 200 }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'white',
          font: {
            size: 11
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
      <Doughnut data={data} options={options} />
    </div>
  );
};

export default DoughnutChart;
