import axios from "axios";

export class Crud {
  API_URL: string;

  constructor(nameComponent: string) {
    this.API_URL =
      "" +
      nameComponent;
  }

  async findAllByStatus() {
    // params = pagination configuration
    return await axios.get(this.API_URL + "/findAllByStatus");
  }

  async findById(id: number) {
    return await axios.get(this.API_URL + "/findById/" + id);
  }

  async save(obj: any) {
    return await axios.post(this.API_URL + "/save", obj);
  }

  async update(obj: any) {
    return await axios.put(this.API_URL + "/update/" + obj.id, obj);
  }
}
