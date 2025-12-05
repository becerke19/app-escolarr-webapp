import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-confirmar-accion-modal',
  templateUrl: './confirmar-accion-modal.component.html',
  styleUrls: ['./confirmar-accion-modal.component.scss']
})
export class ConfirmarAccionModalComponent implements OnInit {

  public titulo: string = "";
  public mensaje: string = "";
  public textoBotonConfirmar: string = "";
  public textoBotonCancelar: string = "CANCELAR";

  constructor(
    private dialogRef: MatDialogRef<ConfirmarAccionModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit(): void {
    this.titulo = this.data.titulo || "Confirmar acción";
    this.mensaje = this.data.mensaje || "¿Estás seguro de realizar esta acción?";
    this.textoBotonConfirmar = this.data.textoBotonConfirmar || "CONFIRMAR";
    this.textoBotonCancelar = this.data.textoBotonCancelar || "CANCELAR";
  }

  public cerrar_modal() {
    this.dialogRef.close({ confirmed: false });
  }

  public confirmar() {
    this.dialogRef.close({ confirmed: true });
  }
}
