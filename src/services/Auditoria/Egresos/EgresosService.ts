import { Crud } from "@/services/Crud/Crud";
import axios from "axios";

export class EgresosService extends Crud {
  constructor() {
    super("Egresos");
  }

  async findById(id: number) {
    return await axios.get(this.API_URL + "/findById/" + id);
  }

  async findByFechaFacturaAndEmpresa(
    anio: number,
    mes: number,
    idEmpresa: number,
    pageNumber: number
  ) {
    return await axios.get(
      this.API_URL +
        "/findByFechaFacturaAndEmpresa/" +
        anio +
        "/" +
        mes +
        "/" +
        idEmpresa,
      {
        params: {
          page: pageNumber,
          size: 50,
        },
      }
    );
  }

  async getJsonXml(formData: FormData) {
    return await axios.post(this.API_URL + "/getJsonXml", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  }

  async generaReportPedido(idEgreso: number) {
    return await axios.get(this.API_URL + "/generaReportPedido/" + idEgreso, {
      responseType: "blob",
    });
  }
}
