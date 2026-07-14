import { Empresa } from "@/class/Facturacion/Empresa";
import { OrganigramaDetalle } from "../OrganigramaDetalle/OrganigramaDetalle";
import { EgresosConceptos } from "../EgresosConceptos/EgresosConceptos";

export class Egreso {
  id: number;
  nombreEmisor: string;
  rfcEmisor: string;
  nombreReceptor: string;
  rfcReceptor: string;
  fechaFactura: string;
  uuid: string;
  total: number;
  ramo: string;
  servOrProd: string | null;
  asunto: string | null;
  numOficio: any;
  otros: string | null

  tipoPersona: string;
  representanteLegal: string;
  finalidad: string;

  idAutorizo: OrganigramaDetalle;
  idSolicito: OrganigramaDetalle;

  idEmpresa: Empresa;

  status: boolean = true;

  egresosConceptosList: EgresosConceptos[];
}
