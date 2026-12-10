import { musicChange } from "./modules/music/controllers/musicController";
import { allNeedReminder } from "./modules/reminder/controllers/reminderController";

export default [
  { path: "/api/music/change", type: "post", action: musicChange },
  { path: "/api/reminder/listAllNeed", type: "get", action: allNeedReminder },
];
