import {
  Component,
  Input,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';

import { BaseChartDirective } from 'ng2-charts';
import {
  ChartConfiguration,
  ChartData,
  ChartType
} from 'chart.js';
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

import { WeatherService, WeatherResponse } from '../../services/weather.service';

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  Title,
  Tooltip,
  Legend
);

type Granularity = 'daily' | 'weekly' | 'monthly';

@Component({
  selector: 'app-weather-chart',
  standalone: true,
  imports: [BaseChartDirective],
  templateUrl: './weather-chart.component.html',
})
export class WeatherChartComponent {
  private weatherService = inject(WeatherService);

  @Input({ required: true }) lat!: number;
  @Input({ required: true }) lng!: number;

  granularities: Granularity[] = ['daily', 'weekly', 'monthly'];
  granularity = signal<Granularity>('daily');

  loading = signal(false);
  error = signal<string | null>(null);

  private weather = signal<WeatherResponse | null>(null);

  private loadEffect = effect(() => {
    if (!this.lat || !this.lng) return;
    this.fetchWeather();
  });

  fetchWeather() {
    this.loading.set(true);
    this.error.set(null);

    this.weatherService.getHistoricalWeather(this.lat, this.lng).subscribe({
      next: data => {
        this.weather.set(data);
        this.loading.set(false);
      },
      error: _ => {
        this.error.set('Weather data not available.');
        this.loading.set(false);
      },
    });
  }

  setGranularity(g: Granularity) {
    this.granularity.set(g);
  }

  private aggregated = computed(() => {
    const data = this.weather();
    if (!data) return null;

    const times = data.hourly.time;
    const temp = data.hourly.temperature_2m;
    const hum = data.hourly.relativehumidity_2m;
    const wind = data.hourly.windspeed_10m;

    const g = this.granularity();
    const bucketSize = g === 'daily' ? 24 : g === 'weekly' ? 24 * 7 : 24 * 30;

    const bucketAvg = (arr: number[]) => {
      const out: number[] = [];
      for (let i = 0; i < arr.length; i += bucketSize) {
        const slice = arr.slice(i, i + bucketSize);
        out.push(slice.reduce((a, b) => a + b, 0) / slice.length);
      }
      return out;
    };

    const labels: string[] = [];
    for (let i = 0; i < times.length; i += bucketSize) {
      labels.push(times[i].split('T')[0]);
    }

    return {
      labels,
      temp: bucketAvg(temp),
      hum: bucketAvg(hum),
      wind: bucketAvg(wind),
    };
  });

  chartData = computed<ChartData<'line'> | null>(() => {
    const a = this.aggregated();
    if (!a) return null;

    return {
      labels: a.labels,
      datasets: [
        {
          label: 'Temperature (°C)',
          data: a.temp,
          tension: 0.35,
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
        },
        {
          label: 'Humidity (%)',
          data: a.hum,
          tension: 0.35,
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
        },
        {
          label: 'Wind speed (km/h)',
          data: a.wind,
          tension: 0.35,
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
        },
      ],
    };
  });

  chartType: ChartType = 'line';

  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: true },
      tooltip: { enabled: true },
    },
    scales: {
      x: { ticks: { maxTicksLimit: 12 } },
    },
  };

  downloadJSON() {
    const data = this.weather();
    if (!data) return;

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'weather-last-year.json';
    a.click();
    URL.revokeObjectURL(url);
  }
}