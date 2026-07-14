import { Crud } from "@/services/Crud/Crud";
import axios from "axios";

export class FormatosGeneradosService extends Crud {
  constructor() {
    super("FormatosGenerados");
  }

  async getFolioSugeridoByEgreso(idEgreso: number){
    return await axios.get(this.API_URL + "/getFolioSugeridoByEgreso/" + idEgreso)
  }
}
