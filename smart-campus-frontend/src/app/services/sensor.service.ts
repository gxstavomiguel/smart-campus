import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { interval } from 'rxjs';
import { switchMap } from 'rxjs/operators';

export interface SensorData {
  temperatura: number;
  umidade: number;
  ratio: number;
  qualidade: string;
  amonia: string;
  fumaca: string;
  outros_gases: string;
  butano: string;
}

@Injectable({ providedIn: 'root' })
export class SensorService {
  private latestUrl = 'http://localhost:5678/webhook/todos-dados';
  private historyUrl = 'http://localhost:5678/webhook/todos-dados';

  public latestData = signal<SensorData>({
    temperatura: 0,
    umidade: 0,
    ratio: 0,
    qualidade: '',
    amonia: '',
    fumaca: '',
    outros_gases: '',
    butano: ''
  });

  public historyData = signal<SensorData[]>([]);

  constructor(private http: HttpClient) {
    this.startPollingLatest();
    this.loadHistory();
  }

  private startPollingLatest() {
    interval(1000)
      .pipe(switchMap(() => this.http.get<SensorData>(this.latestUrl)))
      .subscribe({
        next: (data) => this.latestData.set(data),
        error: (err) => console.error('Erro ao buscar dados mais recentes:', err)
      });
  }

  private loadHistory() {
    this.http.get<SensorData[]>(this.historyUrl).subscribe({
      next: (data) => this.historyData.set(data),
      error: (err) => console.error('Erro ao buscar histórico:', err)
    });
  }

  getLatest() {
    return this.latestData();
  }

  getHistory() {
    return this.historyData();
  }
}
