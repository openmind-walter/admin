import { Component, ViewChild } from '@angular/core';
import { MaterialModule } from '../../../material.module';

import {
  ApexChart,
  ChartComponent,
  ApexDataLabels,
  ApexLegend,
  ApexStroke,
  ApexTooltip,
  ApexAxisChartSeries,
  ApexXAxis,
  ApexYAxis,
  ApexGrid,
  ApexPlotOptions,
  ApexFill,
  NgApexchartsModule,
} from 'ng-apexcharts';
import { TablerIconsModule } from 'angular-tabler-icons';

export interface EarningsChartOption {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  yaxis: ApexYAxis;
  xaxis: ApexXAxis;
  fill: ApexFill;
  tooltip: ApexTooltip;
  stroke: ApexStroke;
  legend: ApexLegend;
  grid: ApexGrid;
}

@Component({
  selector: 'market-overview',
  standalone: true,
  imports: [MaterialModule, TablerIconsModule, NgApexchartsModule],
  templateUrl: './market-overview.component.html',
})
export class MarketOverviewComponent {
  @ViewChild('chart') chart: ChartComponent = Object.create(null);

  public EarningsChartOption: Partial<EarningsChartOption> | any;
  constructor() {
    this.EarningsChartOption = {
      series: [
        {
          name: 'Commission',
          data: [355, 390, 300, 350, 390, 180],
          color: '#03c9d7',
        },
        {
          name: 'Risk',
          data: [280, 250, 325, 215, 250, 310],
          color: '#fb9678',
        },
      ],

      xaxis: {
        categories: ['Cricket', 'Greyhound', 'Soccer', 'Horse Racing', 'Tennis', 'Cycling'],
        axisBorder: {
          show: false
        },
        axisTicks: {
          show: false,
        },
        position: 'top'
      },

      yaxis: {
        show: true,
        max: 400,
        tickAmount: 3,
      },

      chart: {
        toolbar: {
          show: false,
        },
        type: 'bar',
        foreColor: '#adb0bb',
        fontFamily: "'DM Sans',sans-serif",
        height: 600,
      },

      legend: {
        show: false,
      },

      tooltip: {
        theme: 'dark',
      },

      grid: {
        show: true,
        borderColor: 'transparent',
        strokeDashArray: 2,
        padding: {
          left: 0,
          right: 0,
          bottom: 0,
        },
      },

      dataLabels: {
        enabled: true,
        offsetX: 200
      },

      stroke: {
        show: true,
        width: 5,
        colors: ['none'],
      },

      plotOptions: {
        bar: {
          horizontal: true,
          columnWidth: '42%',
          borderRadius: 5,
        },
      },
    };
  }
}
