import * as XLSX from 'xlsx';
import type { StatisticsData } from '../types';

interface ExportOptions {
  fileName?: string;
  sheetName?: string;
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

function formatDateTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function createSummaryData(
  startDate: number,
  endDate: number,
  statisticsData: StatisticsData
) {
  return [
    {
      '统计项目': '统计周期',
      '数值': `${formatDate(startDate)} 至 ${formatDate(endDate)}`
    },
    {
      '统计项目': '总航班数',
      '数值': statisticsData.totalFlights
    },
    {
      '统计项目': '已完成航班',
      '数值': statisticsData.completedFlights
    },
    {
      '统计项目': '取消航班',
      '数值': statisticsData.cancelledFlights
    },
    {
      '统计项目': '紧急降落次数',
      '数值': statisticsData.emergencyLandings
    },
    {
      '统计项目': '碰撞事件',
      '数值': statisticsData.collisionIncidents
    },
    {
      '统计项目': '平均延误时间(分钟)',
      '数值': statisticsData.avgDelay.toFixed(1)
    },
    {
      '统计项目': '总飞行距离(公里)',
      '数值': (statisticsData.totalDistance / 1000).toFixed(2)
    },
    {
      '统计项目': '航班完成率',
      '数值': `${statisticsData.totalFlights > 0
        ? ((statisticsData.completedFlights / statisticsData.totalFlights) * 100).toFixed(1)
        : 0}%`
    },
    {
      '统计项目': '导出时间',
      '数值': formatDateTime(Date.now())
    }
  ];
}

function createRouteStatsData(statisticsData: StatisticsData) {
  return statisticsData.routeStats.map(stat => ({
    '航线名称': stat.route,
    '航班数量': stat.flights,
    '故障次数': stat.faults,
    '平均延误(分钟)': stat.avgDelay.toFixed(1),
    '故障率(%)': stat.flights > 0
      ? ((stat.faults / stat.flights) * 100).toFixed(2)
      : '0.00'
  }));
}

export function exportAirspaceStatistics(
  startDate: number,
  endDate: number,
  statisticsData: StatisticsData,
  options: ExportOptions = {}
): void {
  const {
    fileName = `空域运行统计_${formatDate(startDate)}_${formatDate(endDate)}.xlsx`,
    sheetName = '运行统计'
  } = options;

  const wb = XLSX.utils.book_new();

  const summaryData = createSummaryData(startDate, endDate, statisticsData);
  const summaryWs = XLSX.utils.json_to_sheet(summaryData);
  summaryWs['!cols'] = [{ wch: 25 }, { wch: 40 }];
  XLSX.utils.book_append_sheet(wb, summaryWs, '总体统计');

  const routeData = createRouteStatsData(statisticsData);
  const routeWs = XLSX.utils.json_to_sheet(routeData);
  routeWs['!cols'] = [
    { wch: 20 },
    { wch: 12 },
    { wch: 12 },
    { wch: 15 },
    { wch: 12 }
  ];
  XLSX.utils.book_append_sheet(wb, routeWs, sheetName);

  XLSX.writeFile(wb, fileName);
}

export function downloadExcel(
  data: unknown[],
  fileName: string,
  sheetName: string = 'Sheet1'
): void {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, fileName);
}
