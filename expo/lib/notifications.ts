import { defineNotifications } from "./os/notifications";

export const reminders = defineNotifications({
  pack: {
    label: "Packa skolväskan",
    interruption: "active",
    hiddenPreview: "Påminnelse från Läxhjälp",
  },
  study: {
    label: "Dagens pluggpass",
    interruption: "active",
    hiddenPreview: "Dagens läxpass väntar",
  },
  evening: {
    label: "Kvällskoll",
    interruption: "passive",
    hiddenPreview: "Kolla morgondagens skoldag",
  },
});