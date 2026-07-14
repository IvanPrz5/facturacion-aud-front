import { Crud } from "@/services/Crud/Crud";
import axios from "axios";

export class FormatosCotizacionesService extends Crud {
  constructor() {
    super("FormatosCotizaciones");
  }

  async guardarReporte(formatoCotizacion: any, reporte: any) {
    const entityJson = JSON.stringify(formatoCotizacion);
    const blob = new Blob([entityJson], {
      type: "application/json",
    });

    const formData = new FormData();
    formData.append("file", reporte);
    formData.append("doc", blob);

    return await axios.post(this.API_URL + "/saveOrUpdateReporte", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  async generateFormat(idEgreso: any, idEmpresa: any, obj: any) {
    return await axios.post(this.API_URL + "/generateFormat/" + idEgreso + "/" + idEmpresa, obj, {
      responseType: "blob",
    });
  }

  async previewFormat(id: number) {
    return await axios.get(this.API_URL + "/previewFormat/" + id, {
      responseType: "arraybuffer", // Asegúrate de que la respuesta sea tratada como array de bytes
    });
  }
}
