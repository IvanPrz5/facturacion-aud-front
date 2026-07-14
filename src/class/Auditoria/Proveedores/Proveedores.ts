import { TipoProveedores } from "../TipoProveedor/TipoProveedor";

export class Proveedores {
  id: number;
  nombre: string;
  direccion: string;
  rfc: string;
  telefono: number;
  status: boolean = true;
  idTipoProveedor: TipoProveedores;
}
