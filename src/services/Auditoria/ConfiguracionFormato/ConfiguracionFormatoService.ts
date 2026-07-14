import { Crud } from "@/services/Crud/Crud";
import axios from "axios";

export class ConfiguracionFormatoService extends Crud {
  constructor() {
    super("ConfiguracionFormato");
  }

  async findConfigurationGeneral(idEmpresa: number) {
    return await axios.get(
      this.API_URL + "/findConfigurationGeneral/" + idEmpresa
    );
  }

  async findConfigurationFomatoByProveedorAndEmpresa(
    idEmpresa: number,
    idProveedor: number
  ) {
    return await axios.get(
      this.API_URL +
        "/findConfigurationFomatoByProveedorAndEmpresa/" +
        idEmpresa +
        "/" +
        idProveedor
    );
  }

  async saveOrUpdate(obj: any) {
    return await axios.post(this.API_URL + "/saveOrUpdate", obj);
  }
}
