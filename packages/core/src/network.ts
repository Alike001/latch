import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";

// Node gives each address 250 ms to connect by default. Distant hosts need
// longer, and giving up early looks like an outage.
setDefaultAutoSelectFamilyAttemptTimeout(5_000);
