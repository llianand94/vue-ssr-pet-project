import { getMakes, getModels, getVehicles } from "@/api/vehicles";
import type { Option, Vehicle } from "@/types/vehicle";
import { defineStore } from "pinia";

// reference data for the vehicle selector and the vehicle page;
// each answer is cached, so a value already sent by the server is not requested again
export const useVehicleStore = defineStore("vehicleStore", {
  state: () => ({
    makes: [] as Option[],
    makesLoaded: false,
    modelsByMake: {} as Record<string, Option[]>,
    // key: "make/model"; an empty array means the model does not exist
    vehiclesByModel: {} as Record<string, Vehicle[]>,
    error: false,
  }),
  actions: {
    async fetchMakes() {
      if (this.makesLoaded) return;
      try {
        this.makes = await getMakes();
        this.makesLoaded = true;
        this.error = false;
      } catch {
        this.error = true;
      }
    },
    async fetchModels(make: string) {
      if (this.modelsByMake[make]) return;
      try {
        this.modelsByMake[make] = await getModels(make);
        this.error = false;
      } catch {
        this.error = true;
      }
    },
    async fetchVehicles(make: string, model: string) {
      const key = `${make}/${model}`;
      if (this.vehiclesByModel[key]) return;
      try {
        this.vehiclesByModel[key] = await getVehicles(make, model);
        this.error = false;
      } catch {
        this.error = true;
      }
    },
  },
});
