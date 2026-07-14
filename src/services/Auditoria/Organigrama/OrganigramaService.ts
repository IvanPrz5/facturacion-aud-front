import { Crud } from "@/services/Crud/Crud";
import axios from "axios";

export class OrganigramaService extends Crud{

    constructor () {
        super('Organigrama')
    }

    async findById(id: number){
        return await axios.get(this.API_URL + "/findById/" + id);
    }
    
    async getNoAsignados(anio: number, idEmpresa: number){
        return await axios.get(this.API_URL + "/noAsignados/" + anio + "/" + idEmpresa);
    }
}