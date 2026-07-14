import axios from "axios";
import { Crud } from "@/services/Crud/Crud";

export class OrganigramaDetalleService extends Crud {
    constructor(){
        super("OrganigramaDetalle");
    }

    async findById(id: number){
        return await axios.get(this.API_URL + "/findById/" + id)
    }
    
    async findByAnioAndEmpresa(anio: number, idEmpresa: number) {
        return await axios.get(this.API_URL + "/organigramaActivo/" + anio + "/" + idEmpresa);
    }
}