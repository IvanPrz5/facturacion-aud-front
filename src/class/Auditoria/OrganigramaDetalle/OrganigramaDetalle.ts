import { Empresa } from "@/class/Facturacion/Empresa";
import { Organigrama } from "../Organigrama/Organigrama";

export class OrganigramaDetalle {
  id: number;
  año: number;
  nombre: string = "";
  status: boolean = true;
  idEmpresa: Empresa;
  idOrganigrama: Organigrama;
}
