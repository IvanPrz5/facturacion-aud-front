import { storeApp } from "@/store/app";
import axios from "axios";

export class FacturaMasivaExcelService {
  config() {
    const appStore = storeApp();
    const obj = {
      link: appStore.link + "/FacturaMasivaExcel",
    };
    return obj;
  }

  async descargaFormatoFacturasLayout() {
    return await axios.get(
      this.config().link + "/descargaFormatoFacturasLayout",
      { responseType: "blob" }
    );
  }

  async procesaExcelFacturacionMasiva(idEmpresa: number, file: any) {
    const formData = new FormData();
    if (file != null) {
      formData.append("layout", file);
    }

    return await axios.post(
      this.config().link + "/procesaExcelFacturacionMasiva/" + idEmpresa,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
  }

  async timbraDatosFacuraList(data: any) {
    return await axios.post(
      this.config().link + "/timbraDatosFacuraList",
      data
    );
  }

  async timbraDatoFacturaOptional(data: any) {
    return await axios.post(
      this.config().link + "/timbraDatoFacturaOptional",
      data
    );
  }

  async obtieneUuidUnico(idEmpresa: number) {
    return await axios.get(
      this.config().link + "/obtieneUuidUnico/" + idEmpresa
    );
  }

  async descargaArchivoMaestroZip(
    idEmpresa: number,
    nombreArchivo: string,
    body: any
  ) {
    return await axios.post(
      this.config().link +
        "/descargaArchivoMaestroZip/" +
        idEmpresa +
        "/" +
        nombreArchivo,
      body,
      { responseType: "blob" }
    );
  }

  async descargaZipIndividual(idEmpresa: any, body: any) {
    return await axios.post(
      this.config().link + "/descargaZipIndividual/" + idEmpresa,
      body,
      { responseType: "blob" }
    );
  }

  async obtieneNombreDeArchivosConUuuidTimbradoNoNulo() {
    return await axios.get(
      this.config().link + "/obtieneNombreDeArchivosConUuuidTimbradoNoNulo"
    );
  }
}
