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
import {ApiService} from "../../../../../../shared/src/lib/services/api.service";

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
  data: SportComm[] = [];
  public EarningsChartOption: Partial<EarningsChartOption> | any;
  constructor(private apiService: ApiService) {
    let body = {
      DATE_FROM: new Date('2024-01-01'),
      DATE_TO: new Date()
    }
    this.apiService.send2ServerRelative(`reports/sport_commission`, true, body)
      .subscribe((data) => {
        if (data.status == 'ok') {
          let commission: any[] = [];
          let risk: any[] = [];
          let sports: any[] = [];
          let result = data.result as SportComm[];
          this.data = result;
          let filteredResult = result.filter(item => item.MAX_RISK != 0 || item.MAX_COMMISSION != 0);
          filteredResult.forEach(item => {
            commission.push(item.MAX_COMMISSION? item.MAX_COMMISSION : 0.00);
            risk.push(item.MAX_RISK? item.MAX_RISK : 0.00);
            sports.push(item.SPORT);
          })
          this.EarningsChartOption = {
            series: [
              {
                name: 'Commission',
                data: commission,
                color: '#03c9d7',
              },
              {
                name: 'Risk',
                data: risk,
                color: '#fb9678',
              },
            ],

            xaxis: {
              categories: sports,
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
              max: 100,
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
              show: true,
              position: 'top',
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

            // dataLabels: {
            //   enabled: true,
            //   position: 'bottom',
            //   // offsetX: 30,
            //   style: {
            //     colors: ['#f3c9bd'],
            //   },
            //
            // },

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
                dataLabels: {
                  position: 'bottom',
                  // offsetX: -10,
                  style: {
                    colors: ['#333']
                  },
                }
              },

            },
            
          };
        }
      });

  }


  updateOffsetX() {
    const series = this.EarningsChartOption.series[0].data;
    series.forEach((value: number, index: any) => {
      if (value < 1) {
        // This will display longer bars with more space
        this.EarningsChartOption.dataLabels.offsetX = -30;
      } else {
        this.EarningsChartOption.dataLabels.offsetX = 20;
      }
    });
  }

}

export interface SportComm {
  SPORT: string;
  MAX_RISK: number;
  MAX_COMMISSION: number
}

