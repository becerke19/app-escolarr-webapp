import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FacadeService } from 'src/app/services/facade.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

// Registrar todos los componentes de Chart.js
Chart.register(...registerables);

@Component({
  selector: 'app-graficas-screen',
  templateUrl: './graficas-screen.component.html',
  styleUrls: ['./graficas-screen.component.scss']
})
export class GraficasScreenComponent implements OnInit {

  public name_user: string = "";
  public rol: string = "";
  public token: string = "";

  // Datos para las gráficas
  public totalAdministradores: number = 0;
  public totalMaestros: number = 0;
  public totalAlumnos: number = 0;
  public totalUsuarios: number = 0;

  // Referencias a las gráficas
  private chartHistograma: Chart | null = null;
  private chartBarras: Chart | null = null;
  private chartDona: Chart | null = null;

  constructor(
    public facadeService: FacadeService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.name_user = this.facadeService.getUserCompleteName();
    this.rol = this.facadeService.getUserGroup();
    this.token = this.facadeService.getSessionToken();

    if(this.token == ""){
      this.router.navigate(["/"]);
    }

    // Cargar datos y generar gráficas
    this.cargarDatosUsuarios();
  }

  public cargarDatosUsuarios() {
    // Obtener total de administradores
    this.facadeService.getAdministradores().subscribe(
      (admins: any) => {
        this.totalAdministradores = Array.isArray(admins) ? admins.length : 0;
        this.verificarYGenerarGraficas();
      },
      (error) => {
        console.error("Error al obtener administradores:", error);
        this.totalAdministradores = 0;
        this.verificarYGenerarGraficas();
      }
    );

    // Obtener total de maestros
    this.facadeService.getMaestros().subscribe(
      (maestros: any) => {
        this.totalMaestros = Array.isArray(maestros) ? maestros.length : 0;
        this.verificarYGenerarGraficas();
      },
      (error) => {
        console.error("Error al obtener maestros:", error);
        this.totalMaestros = 0;
        this.verificarYGenerarGraficas();
      }
    );

    // Obtener total de alumnos
    this.facadeService.getAlumnos().subscribe(
      (alumnos: any) => {
        this.totalAlumnos = Array.isArray(alumnos) ? alumnos.length : 0;
        this.verificarYGenerarGraficas();
      },
      (error) => {
        console.error("Error al obtener alumnos:", error);
        this.totalAlumnos = 0;
        this.verificarYGenerarGraficas();
      }
    );
  }

  private verificarYGenerarGraficas() {
    // Solo generar gráficas cuando tengamos todos los datos
    if (this.totalAdministradores >= 0 && this.totalMaestros >= 0 && this.totalAlumnos >= 0) {
      this.totalUsuarios = this.totalAdministradores + this.totalMaestros + this.totalAlumnos;

      // Pequeño delay para asegurar que el DOM está listo
      setTimeout(() => {
        this.generarGraficas();
      }, 100);
    }
  }

  private generarGraficas() {
    this.generarHistograma();
    this.generarGraficaBarras();
    this.generarGraficaDona();
  }

  private generarHistograma() {
    const canvas = document.getElementById('chartHistograma') as HTMLCanvasElement;
    if (!canvas) return;

    // Destruir gráfica anterior si existe
    if (this.chartHistograma) {
      this.chartHistograma.destroy();
    }

    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: ['Administradores', 'Maestros', 'Alumnos'],
        datasets: [{
          label: 'Total de Usuarios',
          data: [this.totalAdministradores, this.totalMaestros, this.totalAlumnos],
          backgroundColor: [
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 206, 86, 0.6)',
            'rgba(75, 192, 192, 0.6)'
          ],
          borderColor: [
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 2,
        plugins: {
          legend: {
            display: true,
            position: 'top',
          },
          title: {
            display: true,
            text: 'Histograma de Usuarios Registrados',
            font: {
              size: 16
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            }
          }
        },
        layout: {
          padding: 10
        }
      }
    };

    this.chartHistograma = new Chart(canvas, config);
  }

  private generarGraficaBarras() {
    const canvas = document.getElementById('chartBarras') as HTMLCanvasElement;
    if (!canvas) return;

    if (this.chartBarras) {
      this.chartBarras.destroy();
    }

    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: ['Administradores', 'Maestros', 'Alumnos'],
        datasets: [{
          label: 'Cantidad de Usuarios',
          data: [this.totalAdministradores, this.totalMaestros, this.totalAlumnos],
          backgroundColor: [
            'rgba(255, 99, 132, 0.6)',
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 206, 86, 0.6)'
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 2,
        indexAxis: 'y', // Barras horizontales
        plugins: {
          legend: {
            display: true,
            position: 'top',
          },
          title: {
            display: true,
            text: 'Gráfica de Barras de Usuarios',
            font: {
              size: 16
            }
          }
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            }
          }
        },
        layout: {
          padding: 10
        }
      }
    };

    this.chartBarras = new Chart(canvas, config);
  }

  private generarGraficaDona() {
    const canvas = document.getElementById('chartDona') as HTMLCanvasElement;
    if (!canvas) return;

    if (this.chartDona) {
      this.chartDona.destroy();
    }

    const config: ChartConfiguration = {
      type: 'doughnut',
      data: {
        labels: ['Administradores', 'Maestros', 'Alumnos'],
        datasets: [{
          label: 'Distribución de Usuarios',
          data: [this.totalAdministradores, this.totalMaestros, this.totalAlumnos],
          backgroundColor: [
            'rgba(153, 102, 255, 0.6)',
            'rgba(255, 159, 64, 0.6)',
            'rgba(75, 192, 192, 0.6)'
          ],
          borderColor: [
            'rgba(153, 102, 255, 1)',
            'rgba(255, 159, 64, 1)',
            'rgba(75, 192, 192, 1)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 1.5,
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
          },
          title: {
            display: true,
            text: 'Gráfica Circular (Dona) de Usuarios',
            font: {
              size: 16
            }
          }
        },
        layout: {
          padding: 20
        }
      }
    };

    this.chartDona = new Chart(canvas, config);
  }

  ngOnDestroy() {
    // Limpiar gráficas al destruir el componente
    if (this.chartHistograma) {
      this.chartHistograma.destroy();
    }
    if (this.chartBarras) {
      this.chartBarras.destroy();
    }
    if (this.chartDona) {
      this.chartDona.destroy();
    }
  }
}
