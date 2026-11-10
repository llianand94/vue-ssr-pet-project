import { clearVehicleCookie, writeVehicleCookie } from "@/config/vehicleCookie";
import { defineStore } from "pinia";

export const useMyVehicleStore = defineStore("myVehicleStore", {
  state: () => ({
    make: undefined as string | undefined,
    model: undefined as string | undefined,
    label: "",
  }),
  actions: {
    set(make: string, model: string, label: string) {
      if (!import.meta.env.SSR) writeVehicleCookie(make, model);
      this.make = make;
      this.model = model;
      this.label = label;
    },
    clear() {
      if (!import.meta.env.SSR) clearVehicleCookie();
      this.make = undefined;
      this.model = undefined;
      this.label = "";
    },
  },
});
