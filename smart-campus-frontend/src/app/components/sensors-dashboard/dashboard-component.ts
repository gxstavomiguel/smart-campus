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
  co2 = signal(0);

  sidebarOpen = signal(true);
  lastUpdate = signal('--:--:--');

  tempChart?: Chart;
  humidityChart?: Chart;
  airChart?: Chart;

  private readonly MAX_DATA_POINTS = 20;

  constructor(private sensorService: SensorService) {
    effect(() => {
      const d: SensorData = this.sensorService.latestData();
      this.updateValues(d);
      this.updateCharts(d);
      this.updateTimestamp();
    });
  }

  executar() {
    fetch('http://localhost:5678/webhook/todos-dados')
      .then(response => response.json())
      .then(data => {
        console.log('Dados recebidos:', data);
      })
      .catch(error => {
        console.error('Erro ao buscar dados:', error);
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
    this.co2.set(d.co2);
    this.amonia.set(String(d.amonia));
    this.fumaca.set(d.fumaca);
    this.qualidade.set(d.qualidade);
  }

  private updateTimestamp() {
    const now = new Date();
    this.lastUpdate.set(now.toLocaleTimeString('pt-BR'));
  }

  private initCharts() {
    this.tempChart = new Chart('tempChart', this.createChartConfig(
      'Temperatura (°C)',
      'rgb(248, 113, 113)',
      'rgba(248, 113, 113, 0.1)'
    ));

    this.humidityChart = new Chart('humidityChart', this.createChartConfig(
      'Umidade (%)',
      'rgb(96, 165, 250)',
      'rgba(96, 165, 250, 0.1)'
    ));

    this.airChart = new Chart('airChart', this.createChartConfig(
      'Qualidade do Ar',
      'rgb(74, 222, 128)',
      'rgba(74, 222, 128, 0.1)'
    ));
  }

  private createChartConfig(
    label: string,
    borderColor: string,
    backgroundColor: string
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
              font: {
                size: 12,
                weight: 'bold'
              },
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
            displayColors: true,
            callbacks: {
              label: (context) => {
                const value = context.parsed?.y ?? 0;
                return `${context.dataset.label}: ${value.toFixed(2)}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            ticks: {
              color: '#9ca3af',
              font: {
                size: 10
              },
              maxRotation: 45,
              minRotation: 45
            }
          },
          y: {
            grid: {
              color: 'rgba(148, 163, 184, 0.1)',
            },
            ticks: {
              color: '#9ca3af',
              font: {
                size: 11
              },
              padding: 8
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'index'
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
    this.updateChart(this.airChart, timestamp, d.ratio || 0);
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

  handleExport() {
    console.log('Exportar dados - Implementar funcionalidade');
    alert('Função de exportação será implementada em breve!');
  }

  handleReset() {
    console.log('Resetar gráficos');

    if (this.tempChart) {
      this.tempChart.data.labels = [];
      this.tempChart.data.datasets[0].data = [];
      this.tempChart.update();
    }

    if (this.humidityChart) {
      this.humidityChart.data.labels = [];
      this.humidityChart.data.datasets[0].data = [];
      this.humidityChart.update();
    }

    if (this.airChart) {
      this.airChart.data.labels = [];
      this.airChart.data.datasets[0].data = [];
      this.airChart.update();
    }

    alert('Gráficos resetados com sucesso!');
  }

  handleSettings() {
    console.log('Abrir configurações - Implementar funcionalidade');
    alert('Configurações serão implementadas em breve!');
  }

  handleAlerts() {
    console.log('Gerenciar alertas - Implementar funcionalidade');
    alert('Sistema de alertas será implementado em breve!');
  }

}
