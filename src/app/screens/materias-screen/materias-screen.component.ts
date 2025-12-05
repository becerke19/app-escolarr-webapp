import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FacadeService } from 'src/app/services/facade.service';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { EliminarUserModalComponent } from 'src/app/modals/eliminar-user-modal/eliminar-user-modal.component';
import { ConfirmarAccionModalComponent } from 'src/app/modals/confirmar-accion-modal/confirmar-accion-modal.component';

@Component({
  selector: 'app-materias-screen',
  templateUrl: './materias-screen.component.html',
  styleUrls: ['./materias-screen.component.scss']
})
export class MateriasScreenComponent implements OnInit {

  public name_user: string = "";
  public rol: string = "";
  public token: string = "";

  // Modelo de la materia
  public materia: any = {
    nrc: '',
    nombre: '',
    seccion: '',
    dias: {
      lunes: false,
      martes: false,
      miercoles: false,
      jueves: false,
      viernes: false
    },
    hora_inicio: '',
    hora_fin: '',
    salon: '',
    programa_educativo: '',
    profesor_asignado: '',
    creditos: ''
  };

  public errors: any = {};
  public lista_materias: any[] = [];
  public mostrarFormulario: boolean = true;
  public modoEdicion: boolean = false;
  public idMateriaEditar: number = 0;

  // Opciones para el programa educativo
  public programas_educativos: string[] = [
    'Ingeniería en Ciencias de la Computación',
    'Licenciatura en Ciencias de la Computación',
    'Ingeniería en Tecnologías de la Información'
  ];

  // Lista de maestros para el select
  public maestros: any[] = [];

  // Angular Material Table
  displayedColumns: string[] = ['nrc', 'nombre', 'seccion', 'profesor', 'programa', 'horario', 'dias', 'salon', 'creditos', 'editar', 'eliminar'];
  dataSource: MatTableDataSource<any>;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    public facadeService: FacadeService,
    private router: Router,
    public dialog: MatDialog
  ) {
    this.dataSource = new MatTableDataSource();
  }

  ngOnInit(): void {
    this.name_user = this.facadeService.getUserCompleteName();
    this.rol = this.facadeService.getUserGroup();
    this.token = this.facadeService.getSessionToken();

    if(this.token == ""){
      this.router.navigate(["/"]);
    }

    // Configurar columnas según el rol del usuario
    if (this.rol === 'administrador') {
      this.displayedColumns = ['nrc', 'nombre', 'seccion', 'profesor', 'programa', 'horario', 'dias', 'salon', 'creditos', 'editar', 'eliminar'];
    } else {
      // Alumnos y maestros solo ven la información, sin opciones de editar/eliminar
      this.displayedColumns = ['nrc', 'nombre', 'seccion', 'profesor', 'programa', 'horario', 'dias', 'salon', 'creditos'];
    }

    // Detectar la ruta para mostrar la vista correspondiente
    const currentUrl = this.router.url;
    if (currentUrl.includes('/lista-materias')) {
      this.mostrarFormulario = false;
    } else {
      this.mostrarFormulario = true;
    }

    // Cargar lista de maestros
    this.obtenerMaestros();

    // Cargar lista de materias
    this.obtenerMaterias();
  }

  public obtenerMaestros() {
    this.facadeService.getMaestros().subscribe(
      (response: any) => {
        console.log("Maestros obtenidos:", response);
        this.maestros = response;
      },
      (error) => {
        console.error("Error al obtener maestros:", error);
        this.maestros = [];
        alert("Error al cargar la lista de maestros. Verifique que existan maestros registrados.");
      }
    );
  }

  public obtenerMaterias() {
    this.facadeService.getMaterias().subscribe(
      (response: any) => {
        console.log("Materias obtenidas:", response);
        this.lista_materias = response;
        this.dataSource.data = this.lista_materias;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      },
      (error) => {
        console.error("Error al obtener materias:", error);
        this.lista_materias = [];
        this.dataSource.data = [];
      }
    );
  }

  public applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  public registrarMateria() {
    // Validar que solo el administrador pueda registrar o editar materias
    if (this.rol !== 'administrador') {
      alert("No tienes permisos para registrar o editar materias. Solo los administradores pueden realizar esta acción.");
      return;
    }

    this.errors = {};

    // Validación NRC: solo números, longitud fija (5 o 6 dígitos)
    if(!this.materia.nrc) {
      this.errors.nrc = "El NRC es requerido";
    } else if(!/^\d+$/.test(this.materia.nrc)) {
      this.errors.nrc = "El NRC solo debe contener caracteres numéricos";
    } else if(this.materia.nrc.length < 5 || this.materia.nrc.length > 6) {
      this.errors.nrc = "El NRC debe tener 5 o 6 dígitos";
    }

    // Validación Nombre de la materia: solo letras y espacios, NO caracteres especiales ni números
    if(!this.materia.nombre) {
      this.errors.nombre = "El nombre de la materia es requerido";
    } else if(!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(this.materia.nombre)) {
      this.errors.nombre = "El nombre solo debe contener letras y espacios (sin números ni caracteres especiales)";
    }

    // Validación Sección: solo números, máximo 3 dígitos
    if(!this.materia.seccion) {
      this.errors.seccion = "La sección es requerida";
    } else if(!/^\d+$/.test(this.materia.seccion)) {
      this.errors.seccion = "La sección solo debe contener números";
    } else if(this.materia.seccion.length > 3) {
      this.errors.seccion = "La sección no puede exceder 3 dígitos";
    }

    // Validación Días: al menos un día seleccionado
    const diasSeleccionados = Object.values(this.materia.dias).filter(dia => dia === true).length;
    if(diasSeleccionados === 0) {
      this.errors.dias = "Debe seleccionar al menos un día de clase";
    }

    // Validación Horario: hora inicio debe ser menor que hora fin
    if(!this.materia.hora_inicio) {
      this.errors.hora_inicio = "La hora de inicio es requerida";
    }
    if(!this.materia.hora_fin) {
      this.errors.hora_fin = "La hora de fin es requerida";
    }
    if(this.materia.hora_inicio && this.materia.hora_fin && this.materia.hora_inicio >= this.materia.hora_fin) {
      this.errors.horario = "La hora de inicio debe ser menor que la hora de fin";
    }

    // Validación Salón: alfanumérico y espacios, máximo 15 caracteres
    if(!this.materia.salon) {
      this.errors.salon = "El salón es requerido";
    } else if(!/^[A-Z0-9\s]+$/i.test(this.materia.salon)) {
      this.errors.salon = "El salón solo debe contener caracteres alfanuméricos y espacios";
    } else if(this.materia.salon.length > 15) {
      this.errors.salon = "El salón no puede exceder 15 caracteres";
    }

    // Validación Programa educativo: debe seleccionar una opción
    if(!this.materia.programa_educativo) {
      this.errors.programa_educativo = "Debe seleccionar un programa educativo";
    }

    // Validación Profesor asignado: debe seleccionar un profesor
    if(!this.materia.profesor_asignado) {
      this.errors.profesor_asignado = "Debe seleccionar un profesor";
    }

    // Validación Créditos: solo números enteros positivos, máximo 2 dígitos
    if(!this.materia.creditos) {
      this.errors.creditos = "Los créditos son requeridos";
    } else if(!/^\d+$/.test(this.materia.creditos.toString())) {
      this.errors.creditos = "Los créditos deben ser un número entero positivo";
    } else if(this.materia.creditos.toString().length > 2) {
      this.errors.creditos = "Los créditos no pueden exceder 2 dígitos";
    } else if(parseInt(this.materia.creditos) <= 0) {
      this.errors.creditos = "Los créditos deben ser un número positivo";
    }

    if(Object.keys(this.errors).length > 0) {
      return;
    }

    // Preparar datos para enviar al backend
    const materiaData: any = {
      nrc: this.materia.nrc,
      nombre: this.materia.nombre,
      seccion: this.materia.seccion,
      dias: this.materia.dias,
      hora_inicio: this.materia.hora_inicio,
      hora_fin: this.materia.hora_fin,
      salon: this.materia.salon,
      programa_educativo: this.materia.programa_educativo,
      profesor_asignado_id: this.materia.profesor_asignado,
      creditos: parseInt(this.materia.creditos)
    };

    // Si estamos en modo edición, agregar el ID
    if (this.modoEdicion) {
      materiaData.id = this.idMateriaEditar;
    }

    // Llamada al servicio para guardar o actualizar
    if (this.modoEdicion) {
      // Actualizar materia existente
      this.facadeService.actualizarMateria(materiaData).subscribe(
        (response) => {
          console.log("Respuesta del servidor:", response);
          alert("Materia actualizada exitosamente");
          this.limpiarFormulario();
          this.obtenerMaterias();
          this.modoEdicion = false;
          this.idMateriaEditar = 0;
        },
        (error) => {
          console.error("Error al actualizar materia:", error);
          const mensaje = error.error?.message || "Error al actualizar la materia";
          alert(mensaje);
        }
      );
    } else {
      // Registrar nueva materia
      this.facadeService.registrarMateria(materiaData).subscribe(
        (response) => {
          console.log("Respuesta del servidor:", response);
          alert("Materia registrada exitosamente");
          this.limpiarFormulario();
          this.obtenerMaterias();
        },
        (error) => {
          console.error("Error al registrar materia:", error);
          const mensaje = error.error?.message || "Error al registrar la materia";
          alert(mensaje);
        }
      );
    }
  }

  public limpiarFormulario() {
    this.materia = {
      nrc: '',
      nombre: '',
      seccion: '',
      dias: {
        lunes: false,
        martes: false,
        miercoles: false,
        jueves: false,
        viernes: false
      },
      hora_inicio: '',
      hora_fin: '',
      salon: '',
      programa_educativo: '',
      profesor_asignado: '',
      creditos: ''
    };
    this.modoEdicion = false;
    this.idMateriaEditar = 0;
    this.errors = {};
  }

  public toggleVista() {
    this.mostrarFormulario = !this.mostrarFormulario;
  }

  public goEditar(idMateria: number) {
    // Validar que solo el administrador pueda editar materias
    if (this.rol !== 'administrador') {
      alert("No tienes permisos para editar materias. Solo los administradores pueden realizar esta acción.");
      return;
    }

    console.log("Editar materia con ID:", idMateria);

    // Mostrar modal de confirmación
    const dialogRef = this.dialog.open(ConfirmarAccionModalComponent, {
      data: {
        titulo: 'Editar materia',
        mensaje: 'Estás a punto de editar esta materia y se generarán los cambios',
        textoBotonConfirmar: 'EDITAR',
        textoBotonCancelar: 'CANCELAR'
      },
      height: '288px',
      width: '328px',
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result.confirmed) {
        // Usuario confirmó la edición
        this.idMateriaEditar = idMateria;
        this.modoEdicion = true;

        // Obtener datos de la materia
        this.facadeService.getMateriaById(idMateria).subscribe(
          (response: any) => {
            console.log("Materia obtenida:", response);

            // Cargar datos en el formulario
            this.materia = {
              nrc: response.nrc,
              nombre: response.nombre,
              seccion: response.seccion,
              dias: response.dias_json,
              hora_inicio: response.hora_inicio,
              hora_fin: response.hora_fin,
              salon: response.salon,
              programa_educativo: response.programa_educativo,
              profesor_asignado: response.profesor,
              creditos: response.creditos
            };

            // Mostrar el formulario
            this.mostrarFormulario = true;
          },
          (error) => {
            console.error("Error al obtener materia:", error);
            alert("Error al cargar los datos de la materia");
          }
        );
      }
    });
  }

  public delete(idMateria: number) {
    const userIdSession = Number(this.facadeService.getUserId());

    // Solo administrador puede eliminar materias
    if (this.rol === 'administrador') {
      const dialogRef = this.dialog.open(EliminarUserModalComponent, {
        data: { id: idMateria, rol: 'materia' },
        height: '288px',
        width: '328px',
      });

      dialogRef.afterClosed().subscribe(result => {
        if (result.isDelete) {
          console.log("Materia eliminada");
          alert("Materia eliminada correctamente.");
          window.location.reload();
        } else {
          alert("Materia no se ha podido eliminar.");
          console.log("No se eliminó la materia");
        }
      });
    } else {
      alert("No tienes permisos para eliminar materias.");
    }
  }

}
