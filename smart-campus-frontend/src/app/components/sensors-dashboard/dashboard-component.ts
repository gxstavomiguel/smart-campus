import { Component, OnInit, OnDestroy, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SensorService, SensorData } from '../../services/sensor.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard-sensores',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-component.html'
})
export class DashboardComponent implements OnInit, OnDestroy {

  temperatura = signal(0);
  umidade = signal(0);
  qualidade = signal('');
  amonia = signal('');
  fumaca = signal('');
  outrosGases = signal('');
  butano = signal('');
  ratio = signal(0);

  sidebarOpen = signal(true);
  lastUpdate = signal('--:--:--');

  tempChart?: Chart;
  humidityChart?: Chart;
  airChart?: Chart;
  lastChartUpdate = 0;
  private readonly MAX_DATA_POINTS = 10;

  constructor(private sensorService: SensorService) {
    effect(() => {
      const d: SensorData = this.sensorService.latestData();
      this.updateValues(d);
      this.updateTimestamp();

      const now = Date.now();
      if(now - this.lastChartUpdate > 5000) {
        this.updateCharts(d);
        this.lastChartUpdate = now;
      }
    });
  }

  ngOnInit() {
    this.initCharts();
  }

  ngOnDestroy() {
    this.tempChart?.destroy();
    this.humidityChart?.destroy();
    this.airChart?.destroy();
  }

  private updateValues(d: SensorData) {
    this.temperatura.set(d.temperatura);
    this.umidade.set(d.umidade);
    this.qualidade.set(d.qualidade);
    this.amonia.set(d.amonia);
    this.fumaca.set(d.fumaca);
    this.outrosGases.set(d.outros_gases);
    this.butano.set(d.butano);
    this.ratio.set(d.ratio);
  }

  private updateTimestamp() {
    const now = new Date();
    this.lastUpdate.set(now.toLocaleTimeString('pt-BR'));
  }

  private initCharts() {
    this.tempChart = new Chart('tempChart', this.createChartConfig(
      'Temperatura (°C)',
      'rgb(248, 113, 113)',
      'rgba(248, 113, 113, 0.1)',
      0 , 60
    ));

    this.humidityChart = new Chart('humidityChart', this.createChartConfig(
      'Umidade (%)',
      'rgb(96, 165, 250)',
      'rgba(96, 165, 250, 0.1)'
    ));

    this.airChart = new Chart('airChart', this.createChartConfig(
      'Índice Ratio (Qualidade)',
      'rgb(74, 222, 128)',
      'rgba(74, 222, 128, 0.1)',
      0 , 3
    ));
  }

  private createChartConfig(
    label: string,
    borderColor: string,
    backgroundColor: string,
    yMin = 0,
    yMax = 100
  ): ChartConfiguration {
    return {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label,
          data: [],
          tension: 0.4,
          borderWidth: 3,
          fill: true,
          backgroundColor,
          borderColor,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: borderColor,
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointHoverBackgroundColor: borderColor,
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 750,
          easing: 'easeInOutQuart'
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              color: '#e5e7eb',
              font: { size: 12, weight: 'bold' },
              padding: 15
            }
          },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            titleColor: '#e5e7eb',
            bodyColor: '#e5e7eb',
            borderColor: borderColor,
            borderWidth: 2,
            padding: 12,
            callbacks: {
              label: (context) => {
                const value = context.parsed?.y ?? 0;
                return `${context.dataset.label}: ${value.toFixed(2)}`;
              }
            }
          }
        },
        scales: {
          x: { ticks: { color: '#9ca3af', maxTicksLimit: 6 }, grid: { display: false } },
          y: { min: yMin, max: yMax, ticks: { color: '#9ca3af' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } }
        }
      }
    };
  }

  private updateCharts(d: SensorData) {
    const timestamp = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

    this.updateChart(this.tempChart, timestamp, d.temperatura);
    this.updateChart(this.humidityChart, timestamp, d.umidade);

    // Agora o gráfico de qualidade usa o Ratio
    this.updateChart(this.airChart, timestamp, d.ratio);
  }

  private updateChart(chart: Chart | undefined, label: string, value: number) {
    if (!chart) return;

    chart.data.labels?.push(label);
    chart.data.datasets[0].data.push(value);

    if (chart.data.labels && chart.data.labels.length > this.MAX_DATA_POINTS) {
      chart.data.labels.shift();
      chart.data.datasets[0].data.shift();
    }

    chart.update('none');
  }

  toggleSidebar() {
    this.sidebarOpen.set(!this.sidebarOpen());
  }
}
