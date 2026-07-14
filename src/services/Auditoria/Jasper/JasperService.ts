import { Crud } from "@/services/Crud/Crud";
import axios from "axios";

export class JasperService extends Crud{

    constructor () {
        super('Jasper')
    }

    async generateReport(typeReport: number, idEgreso: number, idEmpresa: number){
        return await axios.get(this.API_URL + "/generateReport/" + typeReport + "/" + idEgreso + "/" + idEmpresa, {
            responseType: "blob"
        });
    }
}