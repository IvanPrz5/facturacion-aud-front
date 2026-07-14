import { Crud } from "@/services/Crud/Crud";
import axios from "axios";

export class ProveedoresService extends Crud {
  constructor() {
    super("Proveedores");
  }

  async findByIdTipoProveedor(id: number) {
    return await axios.get(this.API_URL + "/findByIdTipoProveedor/" + id);
  }
}
